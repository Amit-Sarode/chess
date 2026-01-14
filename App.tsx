// import { Chess } from 'chess.js';
// import Piece from 'components/Piece';
// import { SIZE, DEVICE_WIDTH } from 'constant';
// import Background from 'containers/Background/Background';
// import React, { useCallback, useMemo, useRef, useState } from 'react';
// import {
//     Dimensions,
//     StatusBar,
//     View,
// } from 'react-native';
// import { GestureHandlerRootView } from 'react-native-gesture-handler';


// function useConst<T>(initialValue: T | (() => T)): T {
//     const ref = useRef<{ value: T }>();
//     if (ref.current === undefined) {
//         ref.current = {
//             value:
//             typeof initialValue === "function"
//                 ? (initialValue as Function)()
//                 : initialValue,
//         };
//     }
//     return ref.current.value;
// }


// function App(): JSX.Element {

//     const backgroundStyle = {
//         flex: 1,
//         backgroundColor: "#313131"
//     };


//     //initializing board height and width
//     const boardStyle = {
//         DEVICE_WIDTH,
//         height: DEVICE_WIDTH
//     }

//     //initializing chess engine
//     const chess = useMemo(() => new Chess(), []);
//     const [ state, setState ] = useState({
//         player: "w",
//         board: chess.board()
//     });

//     const onTurn = useCallback(()=>{
//         setState({
//             player: state.player === "w" ? "b": "w",
//             board: chess.board()
//         })
//     },[chess, state.player])

//     return (
//         <GestureHandlerRootView style={{ ...backgroundStyle, justifyContent: "center" }}>
//             <StatusBar hidden/> 

//             <View style={boardStyle}>
//                 <Background/>

//                 {
//                     state.board.map((row, i) => (
//                         row.map((square, j) => {
//                             if(square === null){
//                                 return null;
//                             } else {
//                                 return <Piece 
//                                     chess={chess}
//                                     enabled={state.player === square.color}
//                                     onTurn={onTurn}
//                                     position={{ x: j*SIZE, y: i*SIZE }} 
//                                     key={`${i}${j}`} 
//                                     id={`${square.color}${square.type}` as const}/>
//                             }
//                         })
//                     ))
//                 }
//             </View>   

//         </GestureHandlerRootView>
//     );
// }

// export default App;



// App.tsx
import { Chess, Square as ChessSquare } from 'chess.js';
import Piece from 'components/Piece';
import Square from 'components/Square'; // We use the Square component directly in App for control
import { SIZE, DEVICE_WIDTH } from 'constant';
import React, { useCallback, useMemo, useState, useEffect } from 'react';
import { StatusBar, View, Text, TouchableOpacity, StyleSheet, LayoutAnimation, Platform, UIManager } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { getBotMove } from 'utils';

// Enable LayoutAnimation for Android
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
}

// -------------------
// Types
// -------------------
type GameMode = 'VS_PLAYER' | 'VS_BOT';
type Screen = 'HOME' | 'GAME';

export default function App(): JSX.Element {
    // -------------------
    // State
    // -------------------
    const [screen, setScreen] = useState<Screen>('HOME');
    const [gameMode, setGameMode] = useState<GameMode>('VS_PLAYER');
    
    const chess = useMemo(() => new Chess(), []);
    
    // Board State
    const [fen, setFen] = useState(chess.fen()); // Use FEN to track board state
    const [validMoves, setValidMoves] = useState<string[]>([]);
    const [selectedSquare, setSelectedSquare] = useState<ChessSquare | null>(null);

    // -------------------
    // Logic
    // -------------------

    const resetGame = () => {
        chess.reset();
        setFen(chess.fen());
        setValidMoves([]);
        setSelectedSquare(null);
    };

    const handleSelectSquare = (square: ChessSquare) => {
        // 1. If we tap a square that is a valid move for the PREVIOUSLY selected piece, move there.
        if (selectedSquare && validMoves.includes(square)) {
            handleMove(selectedSquare, square);
            return;
        }

        // 2. Otherwise, select the new piece (if it belongs to the current turn)
        const piece = chess.get(square);
        if (piece && piece.color === chess.turn()) {
            setSelectedSquare(square);
            const moves = chess.moves({ square, verbose: true });
            setValidMoves(moves.map(m => m.to));
        } else {
            // Tapped empty square or enemy piece without a valid move
            setSelectedSquare(null);
            setValidMoves([]);
        }
    };

    const handleMove = useCallback((from: ChessSquare, to: ChessSquare) => {
        try {
            const move = chess.move({ from, to, promotion: 'q' }); // Auto-promote to Queen for simplicity
            
            if (move) {
                // Animate the state update
                LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
                setFen(chess.fen());
                setValidMoves([]);
                setSelectedSquare(null);
            }
        } catch (e) {
            console.log("Invalid Move");
        }
    }, [chess]);

    // Bot Logic
    useEffect(() => {
        if (gameMode === 'VS_BOT' && chess.turn() === 'b' && !chess.isGameOver()) {
            const timer = setTimeout(() => {
                const move = getBotMove(chess);
                if (move) {
                    handleMove(move.from, move.to);
                }
            }, 500); // 500ms delay for realism
            return () => clearTimeout(timer);
        }
    }, [fen, gameMode, chess, handleMove]);

    const handleUndo = () => {
        chess.undo();
        // If vs Bot, we usually need to undo twice (bot's move + player's move)
        if (gameMode === 'VS_BOT') {
            chess.undo();
        }
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        setFen(chess.fen());
        setValidMoves([]);
        setSelectedSquare(null);
    };

    // -------------------
    // Renders
    // -------------------

    const renderBoard = () => {
        const board = chess.board();
        
        return (
            <View style={{ width: DEVICE_WIDTH, height: DEVICE_WIDTH }}>
                {/* 1. Render Background Squares */}
                <View style={{ flex: 1, flexDirection: 'column' }}>
                    {board.map((row, i) => (
                        <View key={i} style={{ flex: 1, flexDirection: 'row' }}>
                            {row.map((_, j) => {
                                const squareName = String.fromCharCode(97 + j) + (8 - i) as ChessSquare;
                                return (
                                    <Square
                                        key={squareName}
                                        row={i}
                                        col={j}
                                        isHighlighted={selectedSquare === squareName}
                                        isValidMove={validMoves.includes(squareName)}
                                        onPress={() => handleSelectSquare(squareName)}
                                    />
                                );
                            })}
                        </View>
                    ))}
                </View>

                {/* 2. Render Pieces Absolute on top */}
                {board.map((row, i) => (
                    row.map((square, j) => {
                        if (square === null) return null;
                        const squareName = String.fromCharCode(97 + j) + (8 - i) as ChessSquare;
                        
                        return (
                            <Piece
                                key={`${square.color}${square.type}-${squareName}`} // Unique key helps react-native update smoothly
                                id={`${square.color}${square.type}`}
                                position={{ x: j * SIZE, y: i * SIZE }}
                                chess={chess}
                                onTurn={handleMove}
                                onSelect={() => handleSelectSquare(squareName)}
                                enabled={gameMode === 'VS_PLAYER' || chess.turn() === 'w'} // Disable black pieces if bot mode
                            />
                        );
                    })
                ))}
            </View>
        );
    };

    const HomeScreen = () => (
        <View style={styles.menuContainer}>
            <Text style={styles.title}>CHESS</Text>
            <TouchableOpacity style={styles.button} onPress={() => { setGameMode('VS_PLAYER'); resetGame(); setScreen('GAME'); }}>
                <Text style={styles.btnText}>New Game (2 Player)</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.button} onPress={() => { setGameMode('VS_BOT'); resetGame(); setScreen('GAME'); }}>
                <Text style={styles.btnText}>New Game (vs Bot)</Text>
            </TouchableOpacity>
             {/* Simple implementation of "Saved Game" would require AsyncStorage, skipping for brevity */}
        </View>
    );

    return (
        <GestureHandlerRootView style={styles.container}>
            <StatusBar hidden />
            
            {screen === 'HOME' ? (
                <HomeScreen />
            ) : (
                <View style={{ flex: 1, justifyContent: 'center' }}>
                    {renderBoard()}
                    
                    {/* Game Controls */}
                    <View style={styles.controls}>
                        <TouchableOpacity style={styles.smallButton} onPress={handleUndo}>
                            <Text style={styles.btnText}>Undo</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.smallButton} onPress={() => setScreen('HOME')}>
                            <Text style={styles.btnText}>Exit</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            )}
        </GestureHandlerRootView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#313131",
        justifyContent: "center",
    },
    menuContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    title: {
        fontSize: 40,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 50,
        letterSpacing: 5
    },
    button: {
        backgroundColor: '#555',
        paddingVertical: 15,
        paddingHorizontal: 40,
        borderRadius: 8,
        marginVertical: 10,
        width: '80%',
        alignItems: 'center'
    },
    controls: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        marginTop: 30,
        paddingHorizontal: 20
    },
    smallButton: {
        backgroundColor: '#444',
        padding: 10,
        borderRadius: 5,
        width: 100,
        alignItems: 'center'
    },
    btnText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 16
    }
});
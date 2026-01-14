// components/Square.tsx
import { View, Text, TouchableWithoutFeedback } from 'react-native';
import React from 'react';
import { WHITE, BLACK, HIGHLIGHT, MOVE_DOT } from 'constant';

interface SquareProps {
    row: number;
    col: number;
    isHighlighted: boolean; // Is this square the "from" square?
    isValidMove: boolean;   // Can the selected piece move here?
    onPress: () => void;
}

const Square = ({ row, col, isHighlighted, isValidMove, onPress }: SquareProps) => {
    
    const isWhite = (row + col) % 2 === 0;
    const backgroundColor = isHighlighted ? HIGHLIGHT : (isWhite ? WHITE : BLACK);
    const textColor = isWhite ? BLACK : WHITE;
    
    return(
        <TouchableWithoutFeedback onPress={onPress}>
            <View style={{ flex: 1, backgroundColor, padding: 4, justifyContent: "space-between" }}>
                {/* Coordinate Labels */}
                <Text style={{ color: textColor, fontWeight: "500", opacity: col === 0 ? 1 : 0 }}>
                    {8 - row}
                </Text>
                
                {/* Valid Move Indicator (Dot) */}
                {isValidMove && (
                    <View style={{
                        position: 'absolute',
                        alignSelf: 'center',
                        top: '40%',
                        width: 12,
                        height: 12,
                        borderRadius: 6,
                        backgroundColor: MOVE_DOT,
                        zIndex: 10
                    }} />
                )}

                <Text style={{ color: textColor, alignSelf: 'flex-end', fontWeight: "500", opacity: row === 7 ? 1 : 0 }}>
                    {String.fromCharCode("a".charCodeAt(0) + col)}
                </Text>
            </View>
        </TouchableWithoutFeedback>
    )
}

export default Square;
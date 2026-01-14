// components/Piece.tsx
import { Image, TouchableWithoutFeedback } from 'react-native'
import React, { useCallback, useEffect } from 'react'
import { PIECES, SIZE } from 'constant'
import { styles } from './style'
import Animated, { runOnJS, useAnimatedGestureHandler, useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated'
import { PanGestureHandler } from 'react-native-gesture-handler'
import { toPosition, toTranslation } from 'utils'
import { Square } from "chess.js"

interface PieceProp {
    id: string;
    position: { x: number, y: number };
    chess: any;
    onTurn: (from: Square, to: Square) => void;
    onSelect: () => void; // Trigger selection on tap
    enabled: boolean;
}

export default function Piece({ id, position, chess, onTurn, onSelect, enabled }: PieceProp) {

    const isGestureActive = useSharedValue(false);
    const offsetX = useSharedValue(0);
    const offsetY = useSharedValue(0);
    const translateX = useSharedValue(position.x);
    const translateY = useSharedValue(position.y);

    // Update position if the board changes (e.g. undo or tap-to-move)
    useEffect(() => {
        translateX.value = withSpring(position.x);
        translateY.value = withSpring(position.y);
    }, [position.x, position.y]);

    const movePiece = useCallback((from: Square, to: Square) => {
        const moves = chess.moves({ verbose: true });
        const validMove = moves.find((m: any) => m.from === from && m.to === to);
        
        if (validMove) {
            // Valid Move: Let the parent handle the logic
            onTurn(from, to);
        } else {
            // Invalid Move: Snap back
            translateX.value = withSpring(position.x);
            translateY.value = withSpring(position.y);
        }
    }, [chess, onTurn, position.x, position.y]);

    const onGestureEvent = useAnimatedGestureHandler({
        onStart: () => {
            isGestureActive.value = true;
            offsetX.value = translateX.value;
            offsetY.value = translateY.value;
            runOnJS(onSelect)(); // Select this piece visually on start
        },
        onActive: ({ translationX, translationY }) => {
            translateX.value = translationX + offsetX.value;
            translateY.value = translationY + offsetY.value;
        },
        onEnd: () => {
            isGestureActive.value = false;
            const from = toPosition({ x: offsetX.value, y: offsetY.value });
            const to = toPosition({ x: translateX.value, y: translateY.value });
            runOnJS(movePiece)(from, to);
        }
    });

    const style = useAnimatedStyle(() => {
        return {
            position: "absolute",
            zIndex: isGestureActive.value ? 100 : 10,
            transform: [
                { translateX: translateX.value },
                { translateY: translateY.value },
                { scale: withSpring(isGestureActive.value ? 1.2 : 1) } // Pop effect on drag
            ],
        }
    });

    return (
        <PanGestureHandler onGestureEvent={onGestureEvent} enabled={enabled}>
            <Animated.View style={style}>
                {/* Add a tap handler for "Tap to Move" scenarios */}
                <TouchableWithoutFeedback onPress={onSelect}>
                    <Image source={PIECES[id]} style={styles.piece} />
                </TouchableWithoutFeedback>
            </Animated.View>
        </PanGestureHandler>
    )
}
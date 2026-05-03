import { ReactNode, useRef } from 'react';
import { Animated, PanResponder, Pressable, Text, View } from 'react-native';

type SwipeActionRowProps = {
  children: ReactNode;
  onEdit?: () => void;
  onDelete?: () => void;
};

const ACTION_WIDTH = 152;

export function SwipeActionRow({ children, onEdit, onDelete }: SwipeActionRowProps) {
  const translateX = useRef(new Animated.Value(0)).current;

  const animateTo = (value: number) => {
    Animated.spring(translateX, {
      toValue: value,
      useNativeDriver: true,
      bounciness: 0,
      speed: 18,
    }).start();
  };

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gesture) => Math.abs(gesture.dx) > 12 && Math.abs(gesture.dy) < 12,
      onPanResponderMove: (_, gesture) => {
        translateX.setValue(Math.max(-ACTION_WIDTH, Math.min(0, gesture.dx)));
      },
      onPanResponderRelease: (_, gesture) => {
        animateTo(gesture.dx < -48 ? -ACTION_WIDTH : 0);
      },
    }),
  ).current;

  return (
    <View className="mb-3 overflow-hidden rounded-2xl">
      <View className="absolute bottom-0 right-0 top-0 flex-row overflow-hidden rounded-2xl">
        {onEdit ? (
          <Pressable onPress={onEdit} className="w-[76px] items-center justify-center bg-sky-600">
            <Text className="font-bold text-white">Edit</Text>
          </Pressable>
        ) : null}
        {onDelete ? (
          <Pressable onPress={onDelete} className="w-[76px] items-center justify-center bg-red-600">
            <Text className="font-bold text-white">Delete</Text>
          </Pressable>
        ) : null}
      </View>
      <Animated.View style={{ transform: [{ translateX }] }} {...panResponder.panHandlers}>
        {children}
      </Animated.View>
    </View>
  );
}

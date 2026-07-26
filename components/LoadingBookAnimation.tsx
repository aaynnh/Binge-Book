import { Image } from "expo-image";
import { useEffect, useRef } from "react";
import { Animated, Easing, StyleSheet, View } from "react-native";

const bookBase = require("../assets/images/loading-book-base.png");
const pageSheet = require("../assets/images/loading-book-page.png");
const pageCount = 3;

export function LoadingBookAnimation() {
  const pageTurns = useRef(Array.from({ length: pageCount }, () => new Animated.Value(0))).current;

  useEffect(() => {
    const animations = pageTurns.map((pageTurn, index) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(index * 260),
          Animated.timing(pageTurn, {
            duration: 820,
            easing: Easing.inOut(Easing.cubic),
            toValue: 1,
            useNativeDriver: true,
          }),
          Animated.timing(pageTurn, {
            duration: 1,
            toValue: 0,
            useNativeDriver: true,
          }),
          Animated.delay((pageCount - index) * 110),
        ])
      )
    );

    animations.forEach((animation) => animation.start());

    return () => {
      animations.forEach((animation) => animation.stop());
      pageTurns.forEach((pageTurn) => pageTurn.setValue(0));
    };
  }, [pageTurns]);

  return (
    <View accessibilityLabel="Book pages loading animation" style={styles.wrap}>
      <View style={styles.shadow} />
      <Image contentFit="contain" source={bookBase} style={styles.book} />
      {pageTurns.map((pageTurn, index) => (
        <Animated.Image
          key={index}
          source={pageSheet}
          style={[
            styles.page,
            {
              opacity: pageTurn.interpolate({
                inputRange: [0, 0.05, 0.86, 0.94, 1],
                outputRange: [0, 1, 1, 0, 0],
              }),
              transform: [
                { perspective: 800 },
                {
                  translateX: pageTurn.interpolate({
                    inputRange: [0, 0.5, 1],
                    outputRange: [32, 0, -34],
                  }),
                },
                {
                  translateY: pageTurn.interpolate({
                    inputRange: [0, 0.5, 1],
                    outputRange: [8, -27, 9],
                  }),
                },
                {
                  rotateZ: pageTurn.interpolate({
                    inputRange: [0, 0.5, 1],
                    outputRange: ["22deg", "3deg", "-18deg"],
                  }),
                },
                {
                  scaleX: pageTurn.interpolate({
                    inputRange: [0, 0.5, 1],
                    outputRange: [0.72, 0.13, 0.72],
                  }),
                },
                {
                  scaleY: pageTurn.interpolate({
                    inputRange: [0, 0.5, 1],
                    outputRange: [0.82, 1.07, 0.82],
                  }),
                },
              ],
            },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: "center",
    height: 166,
    justifyContent: "center",
    marginBottom: 4,
    overflow: "visible",
    width: 210,
  },
  book: {
    height: 132,
    width: 210,
  },
  page: {
    height: 112,
    left: 86,
    position: "absolute",
    top: 14,
    transformOrigin: "50% 100%",
    width: 64,
    zIndex: 2,
  },
  shadow: {
    backgroundColor: "rgba(7,19,35,0.14)",
    borderRadius: 999,
    bottom: 20,
    height: 14,
    position: "absolute",
    width: 112,
  },
});

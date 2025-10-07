import React, { useState, useEffect, useRef } from "react";
import { View } from "react-native";
import { Text } from "@/src/components";

interface CountdownProps {
  initialSeconds: number;
  isColor?: boolean;
}

const Countdown: React.FC<CountdownProps> = ({ initialSeconds, isColor }) => {
  const [seconds, setSeconds] = useState(initialSeconds);
  const intervalRef = useRef<any>();

  useEffect(() => {
    intervalRef.current = setInterval(() => {
      setSeconds((prevSeconds) => prevSeconds - 1);
    }, 1000);

    return () => clearInterval(intervalRef.current);
  }, []);

  useEffect(() => {
    if (seconds === 0) {
      clearInterval(intervalRef.current);
    }
  }, [seconds]);

  return (
    <View style={{ flexDirection: "row" }}>
      <Text status={isColor ? "placeholder" : ""} category="t6">
        {Math.floor(seconds / 60)}
      </Text>
      <Text status={isColor ? "placeholder" : ""} category="t6">
        {":"}
      </Text>
      <Text status={isColor ? "placeholder" : ""} category="t6">
        {Math.floor(seconds % 60)}
      </Text>
    </View>
  );
};

export default Countdown;

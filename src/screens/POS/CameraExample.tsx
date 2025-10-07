import React from 'react';
import { StyleSheet, View } from 'react-native';
import CaptureImageExpo from './CaptureImageExpo';

// Example usage of the new Expo Camera component
const CameraExample = () => {
  return (
    <View style={styles.container}>
      <CaptureImageExpo />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default CameraExample;
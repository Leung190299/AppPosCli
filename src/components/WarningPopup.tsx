import { Text } from '@/src/components';
import {
  Button,
  Icon,
  StyleService,
  useStyleSheet,
} from '@ui-kitten/components';
import React from 'react';
import {
  Dimensions,
  Modal,
  TouchableOpacity,
  View,
} from 'react-native';

interface WarningPopupProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  content?: string;
  onContinue?: () => void;
  onGoBack?: () => void;
  showContinueButton?: boolean;
  showBackButton?: boolean;
  continueButtonText?: string;
  backButtonText?: string;
  children?: React.ReactNode;
}

const WarningPopup: React.FC<WarningPopupProps> = ({
  visible,
  onClose,
  title = "Thông báo",
  content,
  onContinue,
  onGoBack,
  showContinueButton = true,
  showBackButton = true,
  continueButtonText = "Tiếp tục",
  backButtonText = "Quay lại",
  children
}) => {
  const styles = useStyleSheet(themedStyles);

  return (
    <Modal
      animationType="fade"
      statusBarTranslucent={true}
      transparent
      visible={visible}
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          {/* Close button */}
          <TouchableOpacity
            style={styles.closeButton}
            onPress={onClose}
          >
            <Icon
              pack="ionic"
              name="close-outline"
              style={styles.closeIcon}
            />
          </TouchableOpacity>

          {/* Title */}
          <Text style={styles.title}>
            {title}
          </Text>

          {/* Content */}
          <View>
            {children}
          </View>
          {/* <Text style={styles.content}>
            {content}
          </Text> */}

          {/* Buttons */}
          <View style={styles.buttonContainer}>
            {showBackButton && (
              <Button
                style={[styles.button, styles.backButton]}
                onPress={onGoBack || onClose}
                children={backButtonText}
              />
            )}
            
            {showContinueButton && (
              <Button
                style={[styles.button, styles.continueButton]}
                status="danger"
                onPress={onContinue}
                children={continueButtonText}
              />
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
};

const { width: screenWidth } = Dimensions.get('window');

const themedStyles = StyleService.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    paddingHorizontal: 20,
  },
  container: {
    width: screenWidth * 0.9,
    maxWidth: 472,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    paddingHorizontal: 24,
    paddingVertical: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  closeButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    zIndex: 1,
    padding: 4,
  },
  closeIcon: {
    width: 20,
    height: 20,
    tintColor: '#667080',
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#F30D0D',
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 24,
  },
  content: {
    fontSize: 17,
    fontWeight: '700',
    color: '#000000',
    textAlign: 'justify',
    lineHeight: 35,
    marginBottom: 32,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    gap: 16,
  },
  button: {
    flex: 1,
    maxWidth: 160,
    height: 52,
    borderRadius: 10,
  },
  backButton: {
    backgroundColor: '#939393',
    borderColor: '#939393',
  },
  continueButton: {
    // Will use default danger status styling
  },
});

export default WarningPopup;

import React, { forwardRef, useImperativeHandle, useRef } from 'react';
import { Dimensions, StyleSheet, View } from 'react-native';
import { WebView } from 'react-native-webview';

const { width, height } = Dimensions.get('window');

interface JitsiWebViewProps {
  serverURL: string;
  room: string;
  token?: string;
  config?: {
    hideConferenceTimer?: boolean;
    subject?: string;
    configOverwrite?: any;
  };
  eventListeners?: {
    onReadyToClose?: () => void;
    onEndpointMessageReceived?: () => void;
    onConferenceJoined?: () => void;
  };
  flags?: any;
  style?: any;
}

interface JitsiWebViewRef {
  close: () => void;
}

const JitsiWebView = forwardRef<JitsiWebViewRef, JitsiWebViewProps>(
  ({ serverURL, room, token, config, eventListeners, flags, style }, ref) => {
    const webViewRef = useRef<WebView>(null);

    useImperativeHandle(ref, () => ({
      close: () => {
        // Inject JavaScript to leave the conference before closing
        webViewRef.current?.injectJavaScript(`
          if (window.api && window.api.executeCommand) {
            window.api.executeCommand('hangup');
          }
        `);
        // Call onReadyToClose if available
        if (eventListeners?.onReadyToClose) {
          eventListeners.onReadyToClose();
        }
      },
    }));

    // Construct the Jitsi Meet URL with parameters
    const constructJitsiURL = () => {
      const baseURL = serverURL.endsWith('/') ? serverURL : `${serverURL}/`;
      const encodedRoom = encodeURIComponent(room);

      let url = `${baseURL}${encodedRoom}`;

      // Add configuration parameters
      const params = new URLSearchParams();

      // Add token if provided
      if (token) {
        params.append('jwt', token);
      }

      // Add configuration from config prop
      if (config?.configOverwrite) {
        const configOverwrite = config.configOverwrite;

        if (configOverwrite.prejoinPageEnabled === false) {
          params.append('config.prejoinPageEnabled', 'false');
        }

        if (configOverwrite.welcomePageEnabled === false) {
          params.append('config.welcomePageEnabled', 'false');
        }

        if (configOverwrite.startWithAudioMuted !== undefined) {
          params.append('config.startWithAudioMuted', configOverwrite.startWithAudioMuted.toString());
        }

        if (configOverwrite.startWithVideoMuted !== undefined) {
          params.append('config.startWithVideoMuted', configOverwrite.startWithVideoMuted.toString());
        }

        if (configOverwrite.enableNoisyMicDetection !== undefined) {
          params.append('config.enableNoisyMicDetection', configOverwrite.enableNoisyMicDetection.toString());
        }
      }

      if (config?.subject) {
        params.append('config.subject', config.subject);
      }

      if (config?.hideConferenceTimer === false) {
        params.append('config.hideConferenceTimer', 'false');
      }

      const queryString = params.toString();
      return queryString ? `${url}?${queryString}` : url;
    };

    // JavaScript to inject into the WebView for event handling
    const injectedJavaScript = `
      (function() {
        // Wait for Jitsi Meet API to be available
        function waitForJitsiAPI() {
          if (window.JitsiMeetExternalAPI || window.api) {
            setupJitsiEventListeners();
          } else {
            setTimeout(waitForJitsiAPI, 100);
          }
        }

        function setupJitsiEventListeners() {
          try {
            // Try to get the API instance
            let api = window.api;

            if (!api && window.JitsiMeetExternalAPI) {
              // If no direct api, try to find it in the global scope
              api = window.JitsiMeetExternalAPI.getInstance ?
                window.JitsiMeetExternalAPI.getInstance() : null;
            }

            if (api) {
              // Conference joined event
              api.addEventListener('videoConferenceJoined', function() {
                window.ReactNativeWebView.postMessage(JSON.stringify({
                  type: 'conferenceJoined'
                }));
              });

              // Conference left event
              api.addEventListener('videoConferenceLeft', function() {
                window.ReactNativeWebView.postMessage(JSON.stringify({
                  type: 'conferenceLeft'
                }));
              });

              // Ready to close event
              api.addEventListener('readyToClose', function() {
                window.ReactNativeWebView.postMessage(JSON.stringify({
                  type: 'readyToClose'
                }));
              });

              // Endpoint message received
              api.addEventListener('endpointTextMessageReceived', function() {
                window.ReactNativeWebView.postMessage(JSON.stringify({
                  type: 'endpointMessageReceived'
                }));
              });
            }
          } catch (error) {
            console.log('Error setting up Jitsi event listeners:', error);
          }
        }

        // Start waiting for the API
        waitForJitsiAPI();

        // Alternative approach: Listen for DOM changes
        const observer = new MutationObserver(function(mutations) {
          mutations.forEach(function(mutation) {
            if (mutation.type === 'childList') {
              // Check if conference has started
              const videoElement = document.querySelector('video');
              if (videoElement) {
                window.ReactNativeWebView.postMessage(JSON.stringify({
                  type: 'conferenceJoined'
                }));
                observer.disconnect();
              }
            }
          });
        });

        observer.observe(document.body, {
          childList: true,
          subtree: true
        });

        // Cleanup after 30 seconds
        setTimeout(() => {
          observer.disconnect();
        }, 30000);

      })();
      true; // Required for injected JavaScript
    `;

    const handleMessage = (event: any) => {
      try {
        const data = JSON.parse(event.nativeEvent.data);

        switch (data.type) {
          case 'conferenceJoined':
            if (eventListeners?.onConferenceJoined) {
              eventListeners.onConferenceJoined();
            }
            break;
          case 'conferenceLeft':
          case 'readyToClose':
            if (eventListeners?.onReadyToClose) {
              eventListeners.onReadyToClose();
            }
            break;
          case 'endpointMessageReceived':
            if (eventListeners?.onEndpointMessageReceived) {
              eventListeners.onEndpointMessageReceived();
            }
            break;
        }
      } catch (error) {
        console.log('Error parsing WebView message:', error);
      }
    };

    const handleLoadEnd = () => {
      // Inject the JavaScript after the page has loaded
      webViewRef.current?.injectJavaScript(injectedJavaScript);
    };

    return (
      <View style={[styles.container, style]}>
        <WebView
          ref={webViewRef}
          source={{ uri: constructJitsiURL() }}
          style={styles.webview}
          javaScriptEnabled={true}
          domStorageEnabled={true}
          allowsInlineMediaPlayback={true}
          mediaPlaybackRequiresUserAction={false}
          startInLoadingState={true}
          onMessage={handleMessage}
          onLoadEnd={handleLoadEnd}
          userAgent="Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.0 Mobile/15E148 Safari/604.1"
          mixedContentMode="compatibility"
          allowsFullscreenVideo={true}
          allowsBackForwardNavigationGestures={false}
          bounces={false}
          scrollEnabled={false}
          onShouldStartLoadWithRequest={() => true}
          originWhitelist={['*']}
          onError={(syntheticEvent) => {
            const { nativeEvent } = syntheticEvent;
            console.log('WebView error: ', nativeEvent);
          }}
          onHttpError={(syntheticEvent) => {
            const { nativeEvent } = syntheticEvent;
            console.log('WebView HTTP error: ', nativeEvent);
          }}
        />
      </View>
    );
  }
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: width,
    height: height,
  },
  webview: {
    flex: 1,
  },
});

export default JitsiWebView;
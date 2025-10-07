import { Images } from '@/src/assets/images';
import { HStack, Text, VStack } from '@/src/components';
import React from 'react';
import { Image, TouchableOpacity, View } from 'react-native';

interface SupportLinksProps {
    onOpenZalo: () => void;
    onCallSupport: () => void;
    styles: any;
}

const SupportLinks: React.FC<SupportLinksProps> = ({
    onOpenZalo,
    onCallSupport,
    styles
}) => {
    return (
        <VStack>
            <View
                style={{ flexDirection: "row", alignItems: "center", top: 30 }}
            >
                <View style={styles.styleLine}></View>
                <Text
                    style={{ width: 150, textAlign: "center" }}
                    category="t5-b"
                >
                    Hỗ trợ liên hệ
                </Text>
                <View style={styles.styleLine}></View>
            </View>

            <HStack style={{ top: 60, justifyContent: "space-around" }}>
                <TouchableOpacity
                    style={[
                        styles.support,
                        {
                            flex: 6,
                        },
                    ]}
                    onPress={onOpenZalo}
                >
                    <HStack style={{ justifyContent: "center" }}>
                        <Image
                            source={Images.media["logoZalo"]}
                            //@ts-ignore
                            style={styles.iconSupport}
                        />
                        <Text category="s1" style={{ padding: 5, paddingLeft: 10 }}>
                            Zalo
                        </Text>
                    </HStack>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[
                        styles.support,
                        {
                            flex: 6,
                        },
                    ]}
                    onPress={onCallSupport}
                >
                    <HStack style={{ justifyContent: "center" }}>
                        <Image
                            source={Images.media["hotline"]}
                            //@ts-ignore
                            style={styles.iconSupport}
                        />
                        <Text category="s1" style={{ padding: 5, paddingLeft: 10 }}>
                            Hotline
                        </Text>
                    </HStack>
                </TouchableOpacity>
            </HStack>
            <Text
                category="s1-b"
                style={{ color: "#00000080", marginTop: 80 }}
                center
            >
                {"© Copyright iTel VietNam"}
            </Text>
        </VStack>
    )
}

export default SupportLinks;

import { Icons } from "@/src/assets/icons";
import { Icon } from "@ui-kitten/components";
import React, { FC } from "react";
import { Image, StyleSheet, Text, View } from "react-native";
interface inInfoSim {
  label: string;
  phone: string;
  seri: string;
}
const InfoSim: FC<inInfoSim> = ({ label, phone, seri }) => {
  return (
    <View style={styles.boxInfo}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.boxInput}>
        <View style={styles.boxIcon}>
          <Icon pack='feather' name="smartphone" style={styles.icon}/>
        </View>
        <Text style={styles.text}>{phone}</Text>
      </View>
      <View style={styles.boxInput}>
        <View style={styles.boxIcon}>
        <Image source={Icons.simSub} style={styles.icon} />
        </View>
        <Text style={styles.text}>{seri}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  boxInfo: {
    backgroundColor: "#EC1F24",
    width: "100%",
    borderRadius: 10,
    padding: 20,
    marginTop: 12,
    paddingBottom:30
  },
  label: {
    fontSize: 16,
    fontWeight: '700',
    color:'white'
  },
  boxInput: {
    flexDirection: 'row',
    alignItems:'center',
    borderWidth: 0.5,
    borderColor: 'white',
    backgroundColor:"white",
    borderRadius: 10,
    borderStyle: 'solid',
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginTop:15
  },
  boxIcon: {
    width: 20,
    height: 20,
    marginRight:16
  },
  icon: {
    tintColor: '#00000040',
    width: 20,
    height: 20,
  },
  text: {
    color: '#231F20',
    fontSize:13
  },
});
export default InfoSim;

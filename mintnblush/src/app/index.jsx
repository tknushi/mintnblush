import React from "react";
import { View, Image, StyleSheet, StatusBar, Pressable } from "react-native";
import { useRouter } from "expo-router";  

export default function Welcome() {
  const router = useRouter();
  return (
    <Pressable 
    style={styles.container}
    onPress={() => router.push("dashboard")} >

      <StatusBar barStyle="dark-content" backgroundColor="#F2FFE4" />


      <Image
        source={require("mintnblush/assets/images/mnb.png")}
        style={styles.logo}
        resizeMode="contain"
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F2FFE4",
    justifyContent: "center",
    alignItems: "center",
  },

  logo: {
    width: 230,
    height: 230,
  },
});
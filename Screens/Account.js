import { Text, StyleSheet, View, Image, TouchableOpacity, ScrollView, Switch, TextInput, Modal, Alert } from 'react-native';
import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSettings } from '../settingcontext';
import * as ImagePicker from 'expo-image-picker';
import { updatePassword, updateProfile, EmailAuthProvider, reauthenticateWithCredential } from 'firebase/auth';
import { auth } from '../firebaseConfig';
import { showMessage, firebaseError } from './authHelpers';

export default function Account() {
  const { darkmode, setDarkmode, listmode, setListmode, name, setName, bgA, togglebordercolor, text_color, nameboxcolor } = useSettings();

  const defaultimage =
    'https://thumbs.dreamstime.com/b/group-people-logo-handshake-circle-teamwork-icon-vector-illustrator-150899205.jpg';
  const [imageurl, setimageurl] = useState(defaultimage);
  const [showimagemodal, setshowimagemodal] = useState(false);
  const [newimage, setnewimage] = useState('');

  const [newUsername, setNewUsername] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [saving, setSaving] = useState(false);

  const saveimage = async (url) => {
    await AsyncStorage.setItem('profile', url);
  };
  const loadimage = async () => {
    const temp = await AsyncStorage.getItem('profile');
    if (temp) setimageurl(temp);
  };

  const styles = StyleSheet.create({
    settingRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      borderColor: togglebordercolor,
      borderWidth: 5,
      marginTop: 5,
    },
    settingText: {
      fontSize: 20,
      color: text_color,
    },
    switch: {
      marginTop: 7.5,
    },
  });

  const getUser = async () => {
    try {
      const savedUser = await AsyncStorage.getItem('user');
      const currentUser = JSON.parse(savedUser);
      console.log(currentUser);
      setName(currentUser);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    getUser();
    loadimage();
  }, []);

  const handlesaveimg = () => {
    if (newimage.trim()) {
      setimageurl(newimage);
      saveimage(newimage);
      setnewimage('');
    } else {
      Alert.alert('Please enter a valid image url');
    }
  };

  const handledownloadimg = async () => {
    const { status } = await ImagePicker.rpZEAWYtiB6bJ16NuLbGCc6CZ6jJdKfb63();
    if (status !== 'granted') {
      Alert.alert('Need permission to access photos');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });

    if (!result.canceled) {
      const imageUri = result.assets[0].uri;
      setimageurl(imageUri);
      saveimage(imageUri);
    }
  };

  const handleUpdateCredentials = async () => {
    const user = auth.currentUser;
    if (!user) {
      showMessage('Error', 'No user is currently logged in.');
      return;
    }

    if (!currentPassword) {
      showMessage('Error', 'Please enter your current password to confirm changes.');
      return;
    }

    if (!newUsername.trim() && !newPassword) {
      showMessage('Nothing to update', 'Enter a new username and/or a new password.');
      return;
    }

    if (newPassword) {
      if (newPassword.length < 6) {
        showMessage('Weak Password', 'New password must be at least 6 characters.');
        return;
      }
      if (newPassword !== confirmNewPassword) {
        showMessage('Please try again!', 'New passwords did not match.');
        return;
      }
      if (newPassword === currentPassword) {
        showMessage('Same Password', 'New password must be different from the current one.');
        return;
      }
    }

    setSaving(true);
    try {
      const credential = EmailAuthProvider.credential(user.email, currentPassword);
      await reauthenticateWithCredential(user, credential);

      if (newUsername.trim()) {
        await updateProfile(user, { displayName: newUsername.trim() });
        setName(newUsername.trim());
      }

      if (newPassword) {
        await updatePassword(user, newPassword);
      }

      showMessage('Success', 'Account details updated successfully!');
      setNewUsername('');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
    } catch (error) {
      console.log('Update error:', error.code, error.message);
      if (error.code === 'auth/requires-recent-login') {
        showMessage('Please log in again', 'For security, log out and log back in, then try again.');
      } else {
        showMessage('Update Failed', firebaseError(error.code));
      }
    } finally {
      setSaving(false);
    }
  };

  const boxInput = {
    borderWidth: 3,
    borderRadius: 30,
    backgroundColor: 'white',
    width: '100%',
    paddingHorizontal: 12,
    paddingVertical: 8,
    color: 'black',
  };

  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1, backgroundColor: bgA }} keyboardShouldPersistTaps="handled">
      <View style={{ backgroundColor: nameboxcolor, flexDirection: 'row' }}>
        <TouchableOpacity activeOpacity={0.5} onPress={() => setshowimagemodal(true)}>
          <Image
            source={{ uri: imageurl }}
            style={{ width: 100, height: 100 }}
          />
        </TouchableOpacity>
        <View style={{ flex: 1, justifyContent: 'center' }}>
          <TextInput
            onChangeText={(value) => {
              setName(value);
            }}
            value={name}
            style={{ fontSize: 20 }}
            placeholder="Name"
          />
        </View>
      </View>

      <Modal
        visible={showimagemodal}
        transparent
        onRequestClose={() => setshowimagemodal(false)}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <View style={{ backgroundColor: togglebordercolor, justifyContent: 'center', alignItems: 'center', height: 200, width: 300 }}>
            <Text style={{ color: 'green', fontWeight: 'bold', fontSize: 30 }}>Custom Image!!</Text>
            <TouchableOpacity onPress={handlesaveimg}><Text style={{ color: 'blue' }}>Save Image</Text></TouchableOpacity>
            <TextInput placeholder='URL' value={newimage} onChangeText={setnewimage} style={{ borderColor: 'black', borderRadius: 5, borderWidth: 3, width: 200 }}></TextInput>
            <TouchableOpacity onPress={handledownloadimg}><Text style={{ color: 'blue' }}>Download Image</Text></TouchableOpacity>
            <TouchableOpacity onPress={() => setshowimagemodal(false)}><Text style={{ color: 'blue' }}>Cancel</Text></TouchableOpacity>
          </View>
        </View>
      </Modal>

      <View style={styles.settingRow}>
        <Text style={styles.settingText}>Dark Mode</Text>
        <Switch
          style={styles.switch}
          onValueChange={(value) => setDarkmode(value)}
          value={darkmode}
        />
      </View>

      <View style={styles.settingRow}>
        <Text style={styles.settingText}>*</Text>
        <Switch
          style={styles.switch}
          onValueChange={(value) => setListmode(value)}
          value={listmode}
        />
      </View>

      <View style={{ height: 40 }}></View>

      <View style={{ alignItems: 'center', paddingHorizontal: 15, paddingBottom: 40 }}>
        <View style={{ alignItems: 'center', backgroundColor: 'purple', width: '100%', maxWidth: 400, borderRadius: 30, padding: 15 }}>
          <Text style={{ fontWeight: 'bold', color: 'white', fontSize: 18, marginBottom: 10 }}>
            Update Account
          </Text>

          <TextInput
            style={boxInput}
            placeholder="New Username (optional)"
            placeholderTextColor="#666"
            value={newUsername}
            onChangeText={setNewUsername}
          />
          <View style={{ height: 8 }} />

          <TextInput
            style={boxInput}
            placeholder="Current Password (required)"
            placeholderTextColor="#666"
            secureTextEntry={true}
            autoCapitalize="none"
            value={currentPassword}
            onChangeText={setCurrentPassword}
          />
          <View style={{ height: 8 }} />

          <TextInput
            style={boxInput}
            placeholder="New Password (optional)"
            placeholderTextColor="#666"
            secureTextEntry={true}
            autoCapitalize="none"
            value={newPassword}
            onChangeText={setNewPassword}
          />
          <View style={{ height: 8 }} />

          <TextInput
            style={boxInput}
            placeholder="Confirm New Password"
            placeholderTextColor="#666"
            secureTextEntry={true}
            autoCapitalize="none"
            value={confirmNewPassword}
            onChangeText={setConfirmNewPassword}
          />
          <View style={{ height: 12 }} />

          <TouchableOpacity
            style={{ backgroundColor: '#5796ee', borderRadius: 30, borderWidth: 3, paddingVertical: 8, paddingHorizontal: 20 }}
            onPress={handleUpdateCredentials}
            disabled={saving}
          >
            <Text style={{ color: 'white', fontSize: 16 }}>
              {saving ? 'Saving...' : 'Update Username and Password'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

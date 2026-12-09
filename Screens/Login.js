//placeholder="Email"
          //value={email}
          //onChangeText={setEmail}
          //keyboardType="email-address"
          //autoCapitalize="none"

//placeholder="Password"
          // value={password}
          // onChangeText={setPassword}
          // secureTextEntry={false}

// onPress={Auth}
//           disabled={loading}

import { Text, View, TextInput, TouchableOpacity, Alert, Platform, Modal } from 'react-native';
import { useState } from 'react';
import { signInWithEmailAndPassword, sendPasswordResetEmail} from 'firebase/auth';
import { auth } from '../firebaseConfig';

// Identifies desktop operating systems and web browsers
export const isComputer = ['macos', 'windows', 'linux', 'web'].includes(Platform.OS);

// Identifies standard mobile operating systems
export const isPhone = ['ios', 'android'].includes(Platform.OS);

// Helper string for easy reference
export const deviceType = isComputer ? 'computer' : 'phone';

//How to use above:
//  {isComputer 
//           ? "💻 You are viewing the Desktop interface." 
//           : "📱 You are viewing the Mobile interface."}

export default function Login(props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showFP, setshowFP] = useState(false);
  const [FPemail, setFPemail] = useState('')


  const Auth = async () => {

    if (Platform.OS == 'web'){

    if (!email.trim() || !password.trim()) {
      alert('Missing Fields', 'Please enter your email and password.');
      return;
    }
    if (!email.includes('@')) {
      alert('Invalid Email', "Please enter a valid email with '@'!");
      return;
    }

    if (!email.trim()) {
          alert('Missing Field', 'Please enter your email.');
          return;
        }

    if (!password.trim()) {
        alert('Missing Field', 'Please enter your password.');
        return;
        }
      }

    else{
      
      if (!email.trim() || !password.trim()) {
      Alert.alert('Missing Fields', 'Please enter your email and password.');
      return;
    }
    if (!email.includes('@')) {
      Alert.alert('Invalid Email', "Please enter a valid email with '@'!");
      return;
    }

    if (!email.trim()) {
          Alert.alert('Missing Field', 'Please enter your email.');
          return;
        }

    if (!password.trim()) {
        Alert.alert('Missing Field', 'Please enter your password.');
        return;
        }
    }

    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (err) {
      alert('Login Failed', firebaseError(err.code));
    } finally {
      setLoading(false);
    }
  };

  // const AuthFP = async () => {
  //   console.log('Email Check, ')
  //   console.log(FPemail)
  //   if (Platform.OS == 'web') {
  //     try {
  //     await sendPasswordResetEmail(getAuth(), FPemail.trim());
  //     alert("Check your inbox", "Password reset link sent.")
  //   } catch (e) {
  //     alert("Error", e.code === "auth/invalid-email" ? "Invalid email" : e.message);
  //   }
  // } else {
  //   try {
  //     await sendPasswordResetEmail(getAuth(), FPemail.trim());
  //     Alert.alert("Check your inbox", "Password reset link sent.")
  //   } catch (e) {
  //     Alert.alert("Error", e.code === "auth/invalid-email" ? "Invalid email" : e.message);
  // }
    
  // }};

  const AuthFP = async () => {
  try {
    await sendPasswordResetEmail(auth, FPemail.trim());
    Platform.OS === 'web' ? alert('Password reset link sent. Check your inbox.') : Alert.alert('Check your inbox', 'Password reset link sent.');
  } catch (e) {
    const msg = e.code === 'auth/invalid-email' ? 'Invalid email' : e.message;
    Platform.OS === 'web' ? alert(msg) : Alert.alert('Error', msg);
  }
};

  return(
<View style={{flex:1, backgroundColor:'#F95738', alignItems:'center'}}>
<View style={{height:40}}>
</View>
<View style={{height:40, alignItems:'center', backgroundColor:'green', borderRadius:100}}>
<Text style={{fontSize:30}}>Login</Text>
<Text> {isComputer 
          ? "💻 You are viewing the Desktop interface." 
          : "📱 You are viewing the Mobile interface."}</Text>
</View>

<View style={{height:40}}></View>

<View>
{/* <Image style={{height:300, borderRadius:'100%'}} source={require('')}/> */}
</View>

<View style={{height:40}}></View>

<View style={{alignItems:'center', justifyContent:'center', backgroundColor:'#177E89', borderRadius:100, height: 160, width:422}}> {/*height:243*/}
<TextInput style={{borderColor:'black', borderWidth:3, borderRadius:20, paddingLeft:10, width:300}} placeholder="Username" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none"></TextInput>

<View style={{height:20}}>
</View>

<TextInput style={{borderColor:'black', borderWidth:3, borderRadius:20, paddingLeft:10, width:300}} placeholder="Password" value={password} onChangeText={setPassword} secureTextEntry={true}></TextInput>

<View style={{height:20}}>
</View>

<TouchableOpacity style={{backgroundColor:'#9BC4CB', borderRadius:10, padding:5}} onPress={Auth} disabled={loading}>
<Text style={{fontSize:20}}>Login</Text>
</TouchableOpacity>

<View style={{height:5}}>
</View>

<TouchableOpacity activeOpacity={0.3} onPress={()=>setshowFP(true)}>
<Text style={{color:'#0202fed7', fontWeight:'bold'}}>Forgot Password?</Text>
</TouchableOpacity>

</View>

<Modal
        visible={showFP}
        transparent
        onRequestClose={() => setshowFP(false)}>
        <View style={{flex: 1, justifyContent:'center', alignItems:'center'}}>
        <View style={{backgroundColor: '#de2c08', justifyContent:'center', alignItems:'center', height:200, width:300, borderRadius:100}}> {/* Style background and other stuff here */}
        <Text style={{color:'green', fontWeight:'bold', fontSize:30}}>Change Password</Text>
        <TextInput placeholder='Your Email' value={FPemail} onChangeText={setFPemail} style={{borderColor:'black', borderRadius:5, borderWidth:3, width:200}}></TextInput>
        <TouchableOpacity onPress={()=>{setshowFP(false); AuthFP(); {/* Add Alert in 'Auth' function */}}}><Text style={{color:'#0202fed7'}}>Submit</Text></TouchableOpacity>
        <TouchableOpacity onPress={()=>setshowFP(false)}><Text style={{color:'#0202fed7'}}>Cancel</Text></TouchableOpacity>
        </View>
        </View>
        </Modal>

<View style={{height:120}}></View>

<View style={{alignItems:'center'}}>
<TouchableOpacity style={{backgroundColor:'red', width:90, marginLeft:7}}  onPress={()=>{props.navigation.navigate('Signup')}}>
    <Text style={{fontSize:25}}>Signup?</Text>
    </TouchableOpacity>
</View>

</View>
);
}


function firebaseError(code) {
  switch (code) {
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Incorrect email or password.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait and try again.';
    case 'auth/network-request-failed':
      return 'No internet connection.';
    default:
      return 'Something went wrong. Please try again.';
  }
}
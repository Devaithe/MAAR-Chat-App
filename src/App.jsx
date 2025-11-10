import ChatApp from "./ChatApp"
import Login from "./components/login/Login";
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Notification from "./components/notification/Notification";
import { useEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";
import {auth} from "./lib/firebase";
import { useUserStore } from "./lib/userStore";
import { useChatStore } from "./lib/chatStore";
import Landing from "./components/landing/Landing";
import SupportChat from "./SupportChat";
import SupportAnswer from "./supportAnswer/SupportAnswer";


const AccordingToUser = () => {
  const {currentUser} = useUserStore();

  if(currentUser?.role === "support") {
    return <SupportAnswer/>
  } else {
    return <SupportChat/>
  }
};

const App = () => {

  const {currentUser, isLoading, fetchUserInfo} = useUserStore() 
  const {chatId} = useChatStore() 


  useEffect(()=>{ //always listen authentification, sends latest status (cleanup function)
    const unSub = onAuthStateChanged(auth, (user)=>{ //returns user
      fetchUserInfo(user?.uid); //will try to fetch user
    });

    return () => {
      unSub(); //cleanup function
    };
  }, [fetchUserInfo])

  if (isLoading) return <div className="loading">Loading...</div>

  return (
    
    <div className="container">
      {
        currentUser ? (
          <>
          <Router>
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route path ="/chatapp" element={<ChatApp/>} />
              <Route path="/support" element={<AccordingToUser/>} />
            </Routes>
          </Router>
          </> 
        ) 
        : (<Login/>)
      }
      <Notification/>
    </div>
  )
}

export default App
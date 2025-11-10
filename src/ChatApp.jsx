import List from "./components/list/List";
import Chat from "./components/chat/Chat";
import Detail from "./components/detail/Detail";
import Login from "./components/login/Login";
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Notification from "./components/notification/Notification";
import { useEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";
import {auth} from "./lib/firebase";
import { useUserStore } from "./lib/userStore";
import { useChatStore } from "./lib/chatStore";




const ChatApp = () => {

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
    <div className="emptyContainer">
      {
        currentUser ? (
          <>
          <List/> 
          {chatId && <Chat/>}
          {chatId && <Detail/>}
          </> //if chatid show chat and detail
        ) 
        : (<Login/>)
      }
      <Notification/>
    </div>
  )
}

export default ChatApp

import SupportAnswerList from "./supportAnswerList/SupportAnswerList"
import SupportAnswerChat from "./supportAnswerChat/SupportAnswerChat"
import { useEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";
import {auth} from "../lib/firebase";
import { useUserStore } from "../lib/userStore";
import { useChatStore } from "../lib/chatStore";




const SupportAnswer = () => {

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

  if (isLoading || !currentUser?.id) return <div className="loading">Loading...</div>

 
return (
    <div className="emptyContainer">

          <SupportAnswerList/> 
          {chatId && <SupportAnswerChat/>}

    </div>
  )
}

export default SupportAnswer

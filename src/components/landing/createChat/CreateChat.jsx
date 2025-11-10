import "./createChat.css";
import { collection, query, where, getDoc, getDocs, setDoc, doc, serverTimestamp, arrayUnion, updateDoc } from "firebase/firestore";

import { db } from "../../../lib/firebase";
import { useUserStore } from "../../../lib/userStore";
import { Link } from 'react-router-dom';


const CreateChat = () => {

    const {currentUser} = useUserStore();

  const handleAdd = async ()=>{

    const supportchatsSnapshot = await getDoc(doc(db, "supportchats", currentUser.id));
    const chatRef = collection(db, "chats")
    const supportChatsRef = collection(db, "supportchats")


    
    const supportQuery = query(collection(db, "users"), where("role", "==", "support"))
    const querySnapshot = await getDocs(supportQuery)
    const supportIdsList = querySnapshot.docs.map(doc => doc.id)

    


    try{
      const newChatRef = doc(chatRef) //need document reference to reach Chat id

      if (supportchatsSnapshot.exists()) { //check if currentuser has supportchats
        return; 
      
      }


      await setDoc(newChatRef,  {
        createdAt: serverTimestamp(), 
        type: "support",
        messages: [],
      });

      await setDoc(doc(supportChatsRef, currentUser.id), { //update userchat and pass user id
        chats: arrayUnion({
          chatId: newChatRef.id,
          lastMessage: "", 
          supportIds: supportIdsList,
          updatedAt: Date.now(), //cannot use arrayUnion and Timestamp simultaneously
        }),
      }, {merge: true});

       
      querySnapshot.forEach(async (support) => {
        await setDoc(doc(supportChatsRef, support.id), { //update own chat as well
          chats: arrayUnion({
            chatId: newChatRef.id,
            lastMessage: "", 
            receiverId: currentUser.id,
            updatedAt: Date.now(), 
          }),
        }, {merge: true}); 
      }); 


      console.log("created support chat: " + newChatRef.id)
    }catch(err) {
      console.log(err);
    }
  };



  return (
    <div className="createChat">
      
      <Link to="/support">
      <button onClick={handleAdd}>IT-Support</button>
      </Link>


    </div>
  );
};


export default CreateChat;
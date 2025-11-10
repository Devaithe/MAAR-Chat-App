import { useEffect, useState } from "react";
import "./supportAnswerList.css";
import { doc, onSnapshot, getDoc, updateDoc } from "firebase/firestore";

import { useUserStore } from "../../lib/userStore";
import { useChatStore } from "../../lib/chatStore";
import { db } from "../../lib/firebase";


const SupportAnswerList = () => {
  const [chats, setChats] = useState([]); //store in array after fetching data
  const [input, setInput] = useState(""); //search

  const { currentUser } = useUserStore();
  const { changeChat} = useChatStore();

  
  useEffect(() =>{
    const unsub = onSnapshot(doc(db, "supportchats", currentUser.id), async (res) => {
      const items = res.data().chats;

      const promises = items.map(async (item) => { //fetch user for each item
        const userDocRef = doc(db, "users", item.receiverId);
        const userDocSnap = await getDoc(userDocRef);

        const user = userDocSnap.exists()? userDocSnap.data() : null;

        return {...item, user}; //return chatinformtaion and user
      });

      const chatData = await Promise.all(promises);

      setChats(chatData.sort((a,b)=>b.updatedAt - a.updatedAt));

    });

    return ()=>{
      unsub()
    };
  },[currentUser?.id]); //run whenever userid changes


  const handleSelect = async (chat) =>{
    const supportChats = chats.map((item)=> {
      const { user, ...rest } = item;
      return rest; //only chat information
    })

    const chatIndex = supportChats.findIndex((item)=>item.chatId === chat.chatId);

    supportChats[chatIndex].isSeen = true; 

    const supportChatsRef = doc(db, "supportchats", currentUser.id);

    try{
      await updateDoc(supportChatsRef, {
        chats: supportChats,
      });
      changeChat(chat.chatId, chat.user)
    }

    catch(err){
      console.log(err)
    }

  };

  const filteredChats = chats.filter(c=> 
    c.user.username.toLowerCase().includes (input.toLowerCase())
  );


 

  return (
    <div className="chatList">
      
      <div className="search">
        
        <div className="searchBar">
          <img src="./search.png" alt="search icon"/>
          
          <input type="text" placeholder="Suche" onChange={(e)=>setInput(e.target.value)}/>
        </div>
        
      </div>

      {filteredChats.filter(chat => chat.user).map((chat) => (
        <div 
        className="item" 
        key={chat.chatId} 
        onClick={()=>handleSelect(chat)}
        style={{backgroundColor: chat?.isSeen ? "transparent": "rgba(37, 61, 62, 0.6)"}}
        >
          
          <img src="./avatar.png" alt="avatar" />
          <div className="texts">
            <span>{chat.user.username}</span>
            <p>{chat.lastMessage}</p>
          </div>
        </div>
        ))}
    </div> 
            

  );
};

export default SupportAnswerList;
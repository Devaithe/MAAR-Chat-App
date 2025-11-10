import { useEffect, useState } from "react";
import "./chatList.css";
import AddUser from "./addUser/AddUser";
import { doc, onSnapshot, getDoc, updateDoc } from "firebase/firestore";
import { db } from "../../../lib/firebase";
import { useUserStore } from "../../../lib/userStore";
import { useChatStore } from "../../../lib/chatStore";


const ChatList = () => {
  const [addMode, setAddMode]= useState(false); //while false: "+"
  const [chats, setChats] = useState([]); //store in array after fetching data
  const [input, setInput] = useState(""); //search

  const { currentUser } = useUserStore();
  const { chatId, changeChat} = useChatStore();

  
  useEffect(() =>{
    const unsub = onSnapshot(doc(db, "userchats", currentUser.id), async (res) => {
      const items = res.data().chats;

      const promises = items.map(async (item) => { //fetch user for each item
        const userDocRef = doc(db, "users", item.receiverId);
        const userDocSnap = await getDoc(userDocRef);

        const user = userDocSnap.data();

        return {...item, user}; //return chatinformtaion and user
      });

      const chatData = await Promise.all(promises);

      setChats(chatData.sort((a,b)=>b.updatedAt - a.updatedAt));

    });

    return ()=>{
      unsub()
    };
  },[currentUser.id]); //run whenever userid changes


  const handleSelect = async (chat) =>{
    const userChats = chats.map((item)=> {
      const { user, ...rest } = item;
      return rest; //only chat information
    })

    const chatIndex = userChats.findIndex((item)=>item.chatId === chat.chatId);

    userChats[chatIndex].isSeen = true; 

    const userChatsRef = doc(db, "userchats", currentUser.id);

    try{
      await updateDoc(userChatsRef, {
        chats: userChats,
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
        
        <img src={addMode ? "./minus.png" : "./plus.png"} alt="adding button" className="add"
        onClick={()=>setAddMode((prev) => !prev)}
        />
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
            <span>{chat.user.blocked.includes(currentUser.id)
            ? "user"
            : chat.user.username}</span>
            <p>{chat.lastMessage}</p>
          </div>
        </div>
        ))}

      {addMode && <AddUser userAdded={() => setAddMode(false)} />} 
    </div> 
            

  );
};

export default ChatList;
import "./chat.css";
import EmojiPicker from "emoji-picker-react";
import { arrayUnion, doc, getDoc, onSnapshot, updateDoc } from "firebase/firestore";
import { useState, useEffect, useRef } from "react";
import { db } from "../../lib/firebase";
import { useChatStore } from "../../lib/chatStore";
import { useUserStore } from "../../lib/userStore";

const Chat = () => { 
  const [chat, setChat] = useState();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [img, setImg] = useState({
    file: null, 
    url: ""
  })

  const { chatId, user, isCurrentUserBlocked, isReceiverBlocked } = useChatStore();
  const { currentUser } = useUserStore();

  const endRef = useRef(null);

  useEffect(()=>{ 
    endRef.current?.scrollIntoView({ behavior: "smooth" }); //scrolls down on reload
  },[]);

  useEffect(()=>{
    const unSub = onSnapshot(doc(db, "chats", chatId), 
    (res)=>{
    setChat(res.data())
    })

    return () => {
      unSub();
    };
  }, [chatId])

  console.log(chat)

  
  const handleEmoji = e =>{
    setText((prev) => prev + e.emoji);
    setOpen(false);
  }


  const handleImg = e =>{
    if(e.target.files[0]){
      setImg({
        file:e.target.files[0], 
        url: URL.createObjectURL(e.target.files[0]),
      });
    }   
  };

  
  const handleSend = async ()=>{
    if(text === "") return; //if empty don't do anything

    let imgUrl = null

    try{

      if(img.file){
        imgUrl = await upload(img.file)
      }

      await updateDoc(doc(db, "chats", chatId), {
        messages: arrayUnion({
          senderId: currentUser.id,
          text,
          createdAt: new Date(),
          ...(imgUrl && { img: imgUrl}),
        }),
      });

      const userIDs = [currentUser.id, user.id];

      userIDs.forEach(async (id) => { //run same thing for each id
        const userChatsRef = doc(db, "userchats", id)
        const userChatsSnapshot = await getDoc(userChatsRef)

        if(userChatsSnapshot.exists()){ 
          const userChatsData = userChatsSnapshot.data()

          const chatIndex = userChatsData.chats.findIndex(c=> c.chatId === chatId)

          userChatsData.chats[chatIndex].lastMessage = text;
          userChatsData.chats[chatIndex].isSeen = 
            id === currentUser.id ? true : false;
          userChatsData.chats[chatIndex].updatedAt = Date.now();

          await updateDoc(userChatsRef, {
            chats: userChatsData.chats,
          });
        }
      });

    }catch(err){
      console.log(err)
    }

    setImg({
      file:null,
      url:""
    });

    setText("");
  };

  const getTimeAgo = (dateObject) => {
    if(!dateObject) return "";
    const date = new Date(dateObject);
    const seconds = (Date.now() - date.getTime()) / 1000;
    if (seconds < 60) return "gerade eben";
    if (seconds < 3600) return `${Math.floor(seconds / 60)} Minuten her`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)} Stunden her`;
    return date.toLocaleDateString("de-DE", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };


  return (
    <div className="chat">
      <div className="top"> 
        <div className="user"> 
          <img src="./avatar.png" alt="avatar" />
          <div className="texts">
            <span>{user?.username}</span>
          </div>
        </div> 
      </div>

      <div className="center">
        {chat?.messages?.map((message, index)=> (
          <div 
          className= {message.senderId === currentUser?.id ? "message own" : "message"} 
          key={index}> 
            <div className="texts">
              {message.img && <img src={message.img} alt="" />}
              <p>{message.text}</p>
              <span>{getTimeAgo(message.createdAt?.toDate ? message.createdAt.toDate() : new Date(message.createdAt))}</span>
            </div>
          </div>
        ))}
        {img.url && 
          (<div className="message own">
            <div className="texts">
              <img src={img.url} alt="" />
            </div>
          </div>)}

        <div ref={endRef}></div>
      </div>

      <div className="bottom">
        <div className="icons">
          <label htmlFor="file">
          <img src="./img.png" alt="images" /> {/*when click on image: runs file input*/}
          </label>
          <input type="file" id="file" style={{display:"none"}} onChange={handleImg} /> 
        </div>
        
        <input type="text" placeholder={(isCurrentUserBlocked || isReceiverBlocked) ? "Du kannst keine Nachricht verschicken." : "Schreibe eine Nachricht..."} 
        value={text}
        onChange={e=>setText(e.target.value)}
        disabled={isCurrentUserBlocked || isReceiverBlocked}/>
        
        <div className="emoji">
          <img src="./emoji.png" alt="emojis"
          onClick={()=>setOpen(prev=>!prev)} />

          <div className="picker">
            <EmojiPicker open={open} onEmojiClick={handleEmoji}/> 
          </div>
        </div>
        <button className="sendButton" onClick={handleSend} 
        disabled={isCurrentUserBlocked || isReceiverBlocked}>Senden</button>
      </div>
    </div>
  )
}

export default Chat
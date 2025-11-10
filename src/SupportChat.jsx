import "./supportChat.css";
import EmojiPicker from "emoji-picker-react";
import { arrayUnion, doc, getDoc, onSnapshot, updateDoc } from "firebase/firestore";
import { useState, useEffect, useRef } from "react";
import { db } from "./lib/firebase";
import { useChatStore } from "./lib/chatStore";
import { useUserStore } from "./lib/userStore";



const SupportChat = () => {

  const [chat, setChat] = useState();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [supportChatId, setSupportChatId] = useState(null);
  const [img, setImg] = useState({
    file: null, 
    url: ""
  })

  const { user } = useChatStore();
  const { currentUser } = useUserStore();

  const endRef = useRef(null);

  useEffect(() => {
    const loadChat = async () => {
      const supportChatDoc = await getDoc(doc(db, "supportchats", currentUser.id));
      
      if (supportChatDoc.exists()) {
        const chats = supportChatDoc.data().chats || [];
        
        if (chats.length > 0) {
          const chatId = chats[0].chatId; //only has one element anyways
          setSupportChatId(chatId);

          const unsub = onSnapshot(doc(db, "chats", chatId), (snap) => {
            setChat(snap.data());
          });
          
          return () => unsub();
        }
      }
    };
    loadChat();
  }, [currentUser.id]);


  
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

      await updateDoc(doc(db, "chats", supportChatId), {
        messages: arrayUnion({
          senderId: currentUser.id,
          text,
          createdAt: new Date(),
          ...(imgUrl && { img: imgUrl}),
        }),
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
        <div className="description"> 
          <img src="./avatar.png" alt="avatar" />
          <div className="texts">
            <span>Support</span>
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
        
        <input type="text" placeholder={"Schreibe eine Nachricht..."} 
        value={text}
        onChange={e=>setText(e.target.value)}/>
        
        <div className="emoji">
          <img src="./emoji.png" alt="emojis"
          onClick={()=>setOpen(prev=>!prev)} />

          {open && (
          <div className="picker">
            <EmojiPicker open={open} onEmojiClick={handleEmoji}/> 
          </div>
          )}
        </div>
        <button className="sendButton" onClick={handleSend} 
        >Senden</button>
      </div>
    </div>
  )
}



export default SupportChat

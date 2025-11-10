import { arrayRemove, arrayUnion, doc, updateDoc } from "firebase/firestore";
import { useChatStore } from "../../lib/chatStore"
import { auth, db } from "../../lib/firebase"
import { useUserStore } from "../../lib/userStore";
import "./detail.css"
import { Link } from 'react-router-dom';

const Detail = () => {

  const{chatId, user, isCurrentUserBlocked, isReceiverBlocked, changeBlock} = useChatStore(); 
  const { currentUser } = useUserStore();

  const handleBlock = async () => {
    if(!user) return; //already blocked

    const userDocRef = doc(db, "users", currentUser.id)

    try{
      await updateDoc(userDocRef, {
        blocked: isReceiverBlocked ? arrayRemove(user.id) : arrayUnion(user.id),
      });
      changeBlock()
    }catch(err){
      console.log(err);
    }
  

  }

  return (
    <div className="detail">
      <div className="user">
        <img src="./avatar.png" alt="" />
        <h2>{user?.username}</h2>
      </div>
      
      <div className="info">
        
        
        <button onClick={handleBlock}>
          { isCurrentUserBlocked ? "Sie sind geblockt" 
          : isReceiverBlocked ? "Benutzer geblockt" 
          : "Benutzer blockieren" }
        </button>

        <Link to="/">
        <button className="logout" onClick={()=> auth.signOut()}>Abmelden</button>
        </Link>
      </div>
    </div>
  )
}

export default Detail
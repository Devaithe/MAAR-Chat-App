import "./addUser.css";
import { db } from "../../../../lib/firebase";
import { useUserStore } from "../../../../lib/userStore";
import "./addUser.css"
import { collection, query, where, getDoc, getDocs, setDoc, doc, serverTimestamp, arrayUnion, updateDoc } from "firebase/firestore";
import { useState } from "react";


const AddUser = ( {userAdded} ) => {

  const [user, setUser] = useState(null);

  const {currentUser} = useUserStore();

  const handleSearch = async (e) => {
    e.preventDefault();

    const formData = new FormData(e.target);
    const username = formData.get("username");

    if (!username) {
      console.warn("Username is empty");
      return;
    }

    try { //search user
      const userRef = collection(db, "users"); //reference with collection name "users"
      const q = query(userRef, where("username", "==", username)); //search for any field in user
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) { //if not empty, set user
        const userData = querySnapshot.docs[0].data(); //only 1 item in array (unique username)
        setUser(userData);
      } else {
        setUser(null);
        console.log("No user found");
      }
    } catch (error) {
      console.error("Error fetching user:", error);
    }
  };

const handleAdd = async ()=>{

  const userchatsSnapshot = await getDoc(doc(db, "userchats", currentUser.id));
  const chatRef = collection(db, "chats")
  const userChatsRef = collection(db, "userchats")


  try{

    if (userchatsSnapshot.exists()) { //check if currentuser has userchats
      const userChatsData = userchatsSnapshot.data();
      const existingChat = userChatsData.chats?.find(
        chat => chat.receiverId === user.id //check if chat with this user already exists
      );

      if (existingChat) { 
        console.log("Chat already exists.")
        return userAdded();
      }
    }

    if (currentUser.id === user.id){
      console.log("You cannot add yourself.")
      return userAdded();
    }

    

    const newChatRef = doc(chatRef) //need document reference to reach Chat id

    await setDoc(newChatRef,  {
      createdAt: serverTimestamp(), 
      messages: [],
    });

    await updateDoc(doc(userChatsRef, user.id), { //update userchat and pass user id
      chats: arrayUnion({
        chatId: newChatRef.id,
        lastMessage: "", 
        receiverId: currentUser.id, 
        updatedAt: Date.now(), //cannot use arrayUnion and Timestamp simultaneously
      }),
    });

    await updateDoc(doc(userChatsRef, currentUser.id), { //update own chat as well
      chats: arrayUnion({
        chatId: newChatRef.id,
        lastMessage: "", 
        receiverId: user.id, 
        updatedAt: Date.now(), 
      }),
    });  

    userAdded()
    console.log(newChatRef.id)
  }catch(err) {
    console.log(err);
  }
};



  return (
    <div className="addUser">
      <form onSubmit={handleSearch}>
        <input type="text" placeholder="Benutzername" name="username" />
        <button>Suchen</button>
      </form>
      {user && (
        <div className="user">
          <div className="detail">
            <img src={"./avatar.png"} alt="" />
            <span>{user.username}</span>
          </div>
          <button onClick={handleAdd}>Hinzufügen </button>
        </div>
      )}
    </div>
  );
};


export default AddUser;
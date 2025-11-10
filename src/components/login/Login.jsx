import { useState } from "react";
import "./login.css";
import { toast } from "react-toastify";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from "firebase/auth";
import { auth, db } from "../../lib/firebase";
import { doc, setDoc } from "firebase/firestore";

const Login = () => {

    const [loading, setLoading] = useState(false);

    const handleRegister = async (e) =>{
        e.preventDefault(); //prevents refresh after pressing button
        setLoading(true);
        const formData = new FormData(e.target); //represents "form" ==> reach inputs using names

        const {username, email, password} = Object.fromEntries(formData);
        const allowedDomain = "@sluz.ch"; 

        if (!email.toLowerCase().endsWith(allowedDomain)) {
            toast.error("Bitte benutzen Sie Ihre schulische Emailadresse.");
            setLoading(false);
            return;
        }

        try{ //when new user created, automatically create users and userchats in database
            const res = await createUserWithEmailAndPassword(auth, email, password); //response

            await setDoc(doc(db, "users", res.user.uid), { //collection name and id from response
                username: username,
                email,
                id: res.user.uid,
                blocked: [],
                role: "user",
            });

            await setDoc(doc(db, "userchats", res.user.uid), { 
                chats: [],
            });


        toast.success("Konto erfolgreich erstellt!") //when sign up successful
        }catch(err){
            console.log(err);
            toast.error(err.message);
        }finally {
            setLoading(false);
        }

;
    }
    
    const handleLogin = async (e) =>{ //to use await in function for asyncronous operations
        e.preventDefault(); //prevent refreshing page when button is clicked
        setLoading(true);

        const formData = new FormData(e.target); //represents "form" ==> reach inputs using names

        const {email, password} = Object.fromEntries(formData);

        try{ //code that might error

            await signInWithEmailAndPassword(auth, email, password);

        }catch(err){ //handles the error
            console.log(err);
            toast.error(err.message);
        }
        
        finally{ //runs code regardless of error
            setLoading(false);
        }
    };


  return (
    <div className='login'>

        <div className="item">
            <h2>Anmelden</h2>
            <form onSubmit={handleLogin}>
                <input type="text" placeholder="Email" name="email"/>
                <input type="Password" placeholder="Passwort" name="password" />
                <button>Anmelden</button>
            </form>
        </div>

        <div className="separator"></div>

        <div className="item">
        <h2>Konto erstellen</h2>
            <form onSubmit={handleRegister}>
                <input type="text" placeholder="Name" name="username" />
                <input type="text" placeholder="Email" name="email"/>
                <input type="Password" placeholder="Passwort" name="password" />
                <button>Registrieren</button>
            </form>
        </div>
    </div>
  )
}

export default Login
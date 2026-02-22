const {createHmac, randomBytes} = require ("crypto");
const {Schema, model} = require("mongoose");
const { createTokenForUser } = require("../services/authentication");

const userSchema = new Schema({
fullName:{
    type: String,
    requried:true,
},
email:{
type: String,
    requried:true,
    unique: true,
},
salt:{
type:String,
    requried:true,
},
password:{
    type:String,
    requried:true,
},
profileImageUrl:{
    type:String,
    default:"/images/defaultImage.png",
},
role:{
type:String,
enum : ["USER", "ADMIN"],
default: "USER",
}



},{timestamps:true});

// userSchema.pre("save", function (next)  {
//     const user = this;

//     if (!user.isModified("password")) return next(); 

//     const salt = randomBytes(16).toString(); //first this will create a salt for a user "random 15"
//     const hashedPassword = createHmac("sha256",salt)
//     .update(user.password)
//     .digest("hex");

//     this.salt = salt;
//     this.password =hashedPassword;

//     next();
// });

userSchema.pre("save", async function () {
    if (!this.isModified("password")) return;

    const salt = randomBytes(16).toString("hex");
    const hashedPassword = createHmac("sha256", salt)
        .update(this.password)
        .digest("hex");

    this.salt = salt;
    this.password = hashedPassword;
});

userSchema.static("matchPasswordAndGenerateToken",  async function(email, password) {
     const user =  await this.findOne({email});
     if(!user) throw new Error("User not found !");

     const salt = user.salt;
     const hashedPassword = user.password;

     const userProvidedHash =createHmac("sha256",salt)
    .update(password)
    .digest("hex");
    if(hashedPassword !== userProvidedHash) throw new Error("incorrect password");

const token = createTokenForUser(user);
return token;
})

const User = model("user", userSchema);

module.exports = User;
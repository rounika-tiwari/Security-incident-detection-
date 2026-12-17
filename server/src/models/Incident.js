import mongoose from "mongoose";
const schema=new mongoose.Schema({title:{type:String,required:true},category:String,severity:{type:String,enum:["Low","Medium","High","Critical"],default:"Low"},sourceIp:String,description:String,evidence:[String],recommendation:String,status:{type:String,enum:["Open","Investigating","Contained","Resolved"],default:"Open"},simulated:{type:Boolean,default:false},firstSeen:{type:Date,default:Date.now}},{timestamps:true});
export default mongoose.model("Incident",schema);

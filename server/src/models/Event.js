import mongoose from "mongoose";
const schema=new mongoose.Schema({timestamp:{type:Date,default:Date.now,index:true},sourceIp:String,username:String,eventType:{type:String,required:true},status:String,destinationPort:Number,message:String,source:{type:String,default:"manual"},simulated:{type:Boolean,default:false}},{timestamps:true});
export default mongoose.model("Event",schema);

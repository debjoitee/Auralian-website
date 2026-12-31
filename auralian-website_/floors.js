// All project data lives here. SAMPLE DATA: illustrative, not actual availability.
const PROJECT={name:"The Auralian",location:"Kolkata, West Bengal",builder:"A to Z Builders",
 phone:"+91 70505656667",            // verify: has one digit too many
 rera:"N/A (to be verified)",possession:"28 June 2028"};
// size = sq ft per home, homes per floor, base price in INR, pano = 360 image (data URL or path)
const TYPES={
 "2 BHK":{size:1150,homes:4,price:11500000,pano:window.PANO},
 "3 BHK":{size:1750,homes:4,price:19500000,pano:window.PANO},
 "4 BHK":{size:2600,homes:2,price:32000000,pano:window.PANO},
 "Penthouse":{size:4800,homes:1,price:75000000,pano:window.PANO}};
const FLOORS=Array.from({length:40},(_,i)=>{const n=i+1,
 type=n<=15?"2 BHK":n<=30?"3 BHK":n<=38?"4 BHK":"Penthouse",t=TYPES[type];
 return{n,type,available:(n*7)%(t.homes+1),price:t.price+i*120000};});
// Measured slab lines (pixels in the 2720x1530 image), floor 1 bottom first
const LINES=[1324,1296,1269,1243,1213,1184,1159,1129,1103,1075,1048,1020,992,965,938,908,881,854,826,796,769,741,711,684,657,630,601,575,546,519,491,463,435,407,379,350,323,295,268,239,211];
const TOWER={x:1508,w:508};

import 'dotenv/config';import bcrypt from 'bcryptjs';import {connectDB} from '../config/db.js';import User from '../models/User.js';import ServiceCategory from '../models/ServiceCategory.js';
const categories=['Electrician','Plumber','AC Repair','Appliance Repair','Carpenter','Painter','Cleaning','RO & Water Purifier','Pest Control','Home Maintenance'];
await connectDB();
for(const name of categories)await ServiceCategory.updateOne({name},{$setOnInsert:{name,slug:name.toLowerCase().replace(/[^a-z0-9]+/g,'-')}},{upsert:true});
if(process.env.SEED_ADMIN_EMAIL&&process.env.SEED_ADMIN_PASSWORD){
 const email=process.env.SEED_ADMIN_EMAIL.toLowerCase();
 if(!await User.exists({email}))await User.create({name:'RepairConnect Admin',email,role:'ADMIN',passwordHash:await bcrypt.hash(process.env.SEED_ADMIN_PASSWORD,12)});
}
console.log('Seed completed');process.exit(0);

import { MongoClient } from 'mongodb';
import bcrypt from 'bcrypt';

const MONGODB_URI = process.env.MONGODB_URI || "mongodb+srv://Aashishpropeorty:SACHIN123@property.zn2cowc.mongodb.net/?retryWrites=true&w=majority&appName=Property";
const DB_NAME = "aashish_property";
const NEW_PASSWORD = "Ashish@9991";
const SALT_ROUNDS = 10;

async function main() {
  const client = new MongoClient(MONGODB_URI);
  
  try {
    await client.connect();
    const db = client.db(DB_NAME);
    
    console.log("\n🔍 Finding admin user...\n");
    
    // Find admin user
    const adminUser = await db.collection("users").findOne({
      userType: "admin"
    });
    
    if (!adminUser) {
      console.error("❌ Admin user not found!");
      return;
    }
    
    console.log(`✅ Found admin user: ${adminUser.name || adminUser.email || adminUser.phone}`);
    console.log(`   Email: ${adminUser.email || 'N/A'}`);
    console.log(`   Phone: ${adminUser.phone || 'N/A'}\n`);
    
    // Hash new password
    console.log("🔐 Hashing new password...\n");
    const hashedPassword = await bcrypt.hash(NEW_PASSWORD, SALT_ROUNDS);
    console.log(`✅ Password hashed successfully\n`);
    
    // Update password
    console.log("📝 Updating password in database...\n");
    const result = await db.collection("users").updateOne(
      { _id: adminUser._id },
      {
        $set: {
          password: hashedPassword,
          updatedAt: new Date()
        }
      }
    );
    
    if (result.modifiedCount === 1) {
      console.log("✅ Password updated successfully!\n");
      console.log("📋 New Admin Credentials:");
      console.log(`   Email/Phone: ${adminUser.email || adminUser.phone}`);
      console.log(`   Password: ${NEW_PASSWORD}\n`);
      console.log("🔗 Admin Login URL: /ashu/login\n");
    } else {
      console.error("❌ Failed to update password");
    }
    
  } finally {
    await client.close();
  }
}

main().catch(console.error);

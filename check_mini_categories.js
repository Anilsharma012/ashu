const { MongoClient, ObjectId } = require('mongodb');

const MONGODB_URI = process.env.MONGODB_URI || "mongodb+srv://Aashishpropeorty:SACHIN123@property.zn2cowc.mongodb.net/?retryWrites=true&w=majority&appName=Property";
const DB_NAME = "aashish_property";

async function main() {
  const client = new MongoClient(MONGODB_URI);
  
  try {
    await client.connect();
    const db = client.db(DB_NAME);
    
    const commercialSubcategoryId = "68d4ce508d64a9d355c38720";
    
    // 1. Check existing mini-categories for Commercial
    console.log("\n🔍 Checking existing mini-categories for Commercial...\n");
    const existing = await db.collection("mini_subcategories").find({
      subcategoryId: commercialSubcategoryId
    }).toArray();
    
    console.log(`Found ${existing.length} mini-categories:`);
    existing.forEach(m => {
      console.log(`  - ${m.name} (${m.slug}) [active: ${m.active || m.isActive}]`);
    });
    
    // 2. Create test mini-categories if needed
    const testCategories = [
      { name: "Shop", slug: "shop" },
      { name: "Office", slug: "office" },
      { name: "Warehouse", slug: "warehouse" },
      { name: "Restaurant", slug: "restaurant" },
      { name: "Studio", slug: "studio" }
    ];
    
    console.log("\n📝 Creating/updating mini-categories...\n");
    
    for (const testCat of testCategories) {
      const existingCat = await db.collection("mini_subcategories").findOne({
        subcategoryId: commercialSubcategoryId,
        slug: testCat.slug
      });
      
      if (existingCat) {
        // Update if inactive
        if (!existingCat.active && !existingCat.isActive) {
          await db.collection("mini_subcategories").updateOne(
            { _id: existingCat._id },
            { 
              $set: { 
                active: true, 
                isActive: true,
                updatedAt: new Date()
              } 
            }
          );
          console.log(`✅ Activated: ${testCat.name}`);
        } else {
          console.log(`ℹ️  Already exists: ${testCat.name}`);
        }
      } else {
        // Create new
        const result = await db.collection("mini_subcategories").insertOne({
          subcategoryId: commercialSubcategoryId,
          name: testCat.name,
          slug: testCat.slug,
          description: `${testCat.name} commercial property`,
          icon: "",
          iconUrl: "",
          sortOrder: testCategories.indexOf(testCat),
          active: true,
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date()
        });
        console.log(`✅ Created: ${testCat.name} (ID: ${result.insertedId})`);
      }
    }
    
    // 3. Final count
    console.log("\n✅ Final mini-categories count:");
    const finalCount = await db.collection("mini_subcategories").countDocuments({
      subcategoryId: commercialSubcategoryId,
      $or: [{ active: true }, { isActive: true }]
    });
    console.log(`Total active: ${finalCount}`);
    
  } finally {
    await client.close();
  }
}

main().catch(console.error);

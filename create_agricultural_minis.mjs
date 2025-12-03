import { MongoClient } from 'mongodb';

const MONGODB_URI = process.env.MONGODB_URI || "mongodb+srv://Aashishpropeorty:SACHIN123@property.zn2cowc.mongodb.net/?retryWrites=true&w=majority&appName=Property";
const DB_NAME = "aashish_property";

async function main() {
  const client = new MongoClient(MONGODB_URI);
  
  try {
    await client.connect();
    const db = client.db(DB_NAME);
    
    // First, find the Agricultural subcategory ID
    console.log("\n🔍 Finding Agricultural subcategory...\n");
    const agriculturalSubcat = await db.collection("subcategories").findOne({
      slug: "agricultural"
    });
    
    if (!agriculturalSubcat) {
      console.error("❌ Agricultural subcategory not found!");
      return;
    }
    
    const agriculturalSubcategoryId = agriculturalSubcat._id.toString();
    console.log(`✅ Found Agricultural subcategory ID: ${agriculturalSubcategoryId}\n`);
    
    // Check existing mini-categories for Agricultural
    console.log("🔍 Checking existing mini-categories for Agricultural...\n");
    const existing = await db.collection("mini_subcategories").find({
      subcategoryId: agriculturalSubcategoryId
    }).toArray();
    
    console.log(`Found ${existing.length} mini-categories:`);
    existing.forEach(m => {
      console.log(`  - ${m.name} (${m.slug}) [active: ${m.active || m.isActive}]`);
    });
    
    // Create test mini-categories for Agricultural
    const testCategories = [
      { name: "Farm Land", slug: "farm-land" },
      { name: "Orchard", slug: "orchard" },
      { name: "Dairy Farm", slug: "dairy-farm" },
      { name: "Fishery", slug: "fishery" },
      { name: "Greenhouse", slug: "greenhouse" }
    ];
    
    console.log("\n📝 Creating/updating mini-categories for Agricultural...\n");
    
    for (const testCat of testCategories) {
      const existingCat = await db.collection("mini_subcategories").findOne({
        subcategoryId: agriculturalSubcategoryId,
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
          subcategoryId: agriculturalSubcategoryId,
          name: testCat.name,
          slug: testCat.slug,
          description: `${testCat.name} agricultural property`,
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
    
    // Final count
    console.log("\n✅ Final mini-categories count for Agricultural:");
    const finalCount = await db.collection("mini_subcategories").countDocuments({
      subcategoryId: agriculturalSubcategoryId,
      $or: [{ active: true }, { isActive: true }]
    });
    console.log(`Total active: ${finalCount}\n`);
    
  } finally {
    await client.close();
  }
}

main().catch(console.error);

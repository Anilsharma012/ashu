import { MongoClient } from 'mongodb';

const MONGODB_URI = process.env.MONGODB_URI || "mongodb+srv://Aashishpropeorty:SACHIN123@property.zn2cowc.mongodb.net/?retryWrites=true&w=majority&appName=Property";
const DB_NAME = "aashish_property";

async function main() {
  const client = new MongoClient(MONGODB_URI);
  
  try {
    await client.connect();
    const db = client.db(DB_NAME);
    
    // Find Rent category
    console.log("\n🔍 Finding Rent category...\n");
    const rentCategory = await db.collection("categories").findOne({
      slug: "rent"
    });
    
    if (!rentCategory) {
      console.error("❌ Rent category not found!");
      return;
    }
    
    const rentCategoryId = rentCategory._id.toString();
    console.log(`✅ Found Rent category ID: ${rentCategoryId}\n`);
    
    // Find Commercial and Agricultural subcategories under Rent
    const commercialSubcat = await db.collection("subcategories").findOne({
      categoryId: rentCategoryId,
      slug: "commercial"
    });
    
    const agriculturalSubcat = await db.collection("subcategories").findOne({
      categoryId: rentCategoryId,
      slug: "agricultural"
    });
    
    if (!commercialSubcat || !agriculturalSubcat) {
      console.error("❌ Commercial or Agricultural subcategory not found under Rent!");
      console.log("Commercial:", commercialSubcat ? "Found" : "NOT FOUND");
      console.log("Agricultural:", agriculturalSubcat ? "Found" : "NOT FOUND");
      return;
    }
    
    const commercialId = commercialSubcat._id.toString();
    const agriculturalId = agriculturalSubcat._id.toString();
    
    console.log(`✅ Found Commercial subcategory ID: ${commercialId}`);
    console.log(`✅ Found Agricultural subcategory ID: ${agriculturalId}\n`);
    
    // Define mini-categories for each
    const commercialMinis = [
      { name: "Shop", slug: "shop" },
      { name: "Office", slug: "office" },
      { name: "Warehouse", slug: "warehouse" },
      { name: "Restaurant", slug: "restaurant" },
      { name: "Studio", slug: "studio" }
    ];
    
    const agriculturalMinis = [
      { name: "Farm Land", slug: "farm-land" },
      { name: "Orchard", slug: "orchard" },
      { name: "Dairy Farm", slug: "dairy-farm" },
      { name: "Fishery", slug: "fishery" },
      { name: "Greenhouse", slug: "greenhouse" }
    ];
    
    // Create mini-categories for Commercial under Rent
    console.log("📝 Creating mini-categories for Rent → Commercial...\n");
    for (const mini of commercialMinis) {
      const existing = await db.collection("mini_subcategories").findOne({
        subcategoryId: commercialId,
        slug: mini.slug
      });
      
      if (existing) {
        if (!existing.active && !existing.isActive) {
          await db.collection("mini_subcategories").updateOne(
            { _id: existing._id },
            { $set: { active: true, isActive: true, updatedAt: new Date() } }
          );
          console.log(`✅ Activated: ${mini.name}`);
        } else {
          console.log(`ℹ️  Already exists: ${mini.name}`);
        }
      } else {
        const result = await db.collection("mini_subcategories").insertOne({
          subcategoryId: commercialId,
          name: mini.name,
          slug: mini.slug,
          description: `${mini.name} rental property`,
          icon: "",
          iconUrl: "",
          sortOrder: commercialMinis.indexOf(mini),
          active: true,
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date()
        });
        console.log(`✅ Created: ${mini.name}`);
      }
    }
    
    // Create mini-categories for Agricultural under Rent
    console.log("\n📝 Creating mini-categories for Rent → Agricultural...\n");
    for (const mini of agriculturalMinis) {
      const existing = await db.collection("mini_subcategories").findOne({
        subcategoryId: agriculturalId,
        slug: mini.slug
      });
      
      if (existing) {
        if (!existing.active && !existing.isActive) {
          await db.collection("mini_subcategories").updateOne(
            { _id: existing._id },
            { $set: { active: true, isActive: true, updatedAt: new Date() } }
          );
          console.log(`✅ Activated: ${mini.name}`);
        } else {
          console.log(`ℹ️  Already exists: ${mini.name}`);
        }
      } else {
        const result = await db.collection("mini_subcategories").insertOne({
          subcategoryId: agriculturalId,
          name: mini.name,
          slug: mini.slug,
          description: `${mini.name} rental property`,
          icon: "",
          iconUrl: "",
          sortOrder: agriculturalMinis.indexOf(mini),
          active: true,
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date()
        });
        console.log(`✅ Created: ${mini.name}`);
      }
    }
    
    // Final counts
    console.log("\n✅ Summary:");
    const commercialCount = await db.collection("mini_subcategories").countDocuments({
      subcategoryId: commercialId,
      $or: [{ active: true }, { isActive: true }]
    });
    const agriculturalCount = await db.collection("mini_subcategories").countDocuments({
      subcategoryId: agriculturalId,
      $or: [{ active: true }, { isActive: true }]
    });
    console.log(`Rent → Commercial: ${commercialCount} mini-categories`);
    console.log(`Rent → Agricultural: ${agriculturalCount} mini-categories\n`);
    
  } finally {
    await client.close();
  }
}

main().catch(console.error);

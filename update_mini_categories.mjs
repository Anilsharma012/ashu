import { MongoClient } from 'mongodb';

const MONGODB_URI = process.env.MONGODB_URI || "mongodb+srv://Aashishpropeorty:SACHIN123@property.zn2cowc.mongodb.net/?retryWrites=true&w=majority&appName=Property";
const DB_NAME = "aashish_property";

async function main() {
  const client = new MongoClient(MONGODB_URI);
  
  try {
    await client.connect();
    const db = client.db(DB_NAME);
    
    // Commercial mini-categories (6)
    const commercialMinis = [
      { name: "Shop", slug: "shop", description: "Retail shops and storefronts" },
      { name: "Office Space", slug: "office-space", description: "Office spaces and suites" },
      { name: "Showroom", slug: "showroom", description: "Showrooms and display spaces" },
      { name: "Warehouse", slug: "warehouse", description: "Warehouses and storage spaces" },
      { name: "Factory", slug: "factory", description: "Industrial factories and units" },
      { name: "Restaurant Space", slug: "restaurant-space", description: "Food and beverage spaces" }
    ];
    
    // Agricultural mini-categories (8)
    const agriculturalMinis = [
      { name: "Agricultural Land", slug: "agricultural-land", description: "Vacant agricultural land for cultivation" },
      { name: "Farmhouse with Land", slug: "farmhouse-with-land", description: "Farmhouses with surrounding agricultural land" },
      { name: "Orchard/Plantation", slug: "orchard-plantation", description: "Fruit orchards and tree plantations" },
      { name: "Dairy Farm", slug: "dairy-farm", description: "Dairy farming properties with facilities" },
      { name: "Poultry Farm", slug: "poultry-farm", description: "Poultry farming properties and units" },
      { name: "Fish/Prawn Farm", slug: "fish-prawn-farm", description: "Aquaculture and fish farming properties" },
      { name: "Polyhouse/Greenhouse", slug: "polyhouse-greenhouse", description: "Protected cultivation structures" },
      { name: "Pasture/Grazing Land", slug: "pasture-grazing-land", description: "Land for cattle grazing and pasturing" }
    ];
    
    // Find all Commercial and Agricultural subcategories (both Buy and Rent)
    const commercialSubcats = await db.collection("subcategories").find({
      slug: "commercial"
    }).toArray();
    
    const agriculturalSubcats = await db.collection("subcategories").find({
      $or: [
        { slug: "agricultural" },
        { slug: "agriculture" }
      ]
    }).toArray();
    
    console.log(`\n📝 Found ${commercialSubcats.length} Commercial subcategories`);
    console.log(`📝 Found ${agriculturalSubcats.length} Agricultural subcategories\n`);
    
    // Update Commercial mini-categories
    console.log("🔄 Updating Commercial mini-categories...\n");
    for (const subcat of commercialSubcats) {
      const subcatId = subcat._id.toString();
      console.log(`  → ${subcat.name} (${subcat.slug}) [ID: ${subcatId}]`);
      
      // Delete old mini-categories for this subcategory
      await db.collection("mini_subcategories").deleteMany({
        subcategoryId: subcatId
      });
      
      // Create new ones
      for (let i = 0; i < commercialMinis.length; i++) {
        const mini = commercialMinis[i];
        const result = await db.collection("mini_subcategories").insertOne({
          subcategoryId: subcatId,
          name: mini.name,
          slug: mini.slug,
          description: mini.description,
          icon: "",
          iconUrl: "",
          sortOrder: i,
          active: true,
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date()
        });
        console.log(`     ✅ ${mini.name}`);
      }
      console.log("");
    }
    
    // Update Agricultural mini-categories
    console.log("🔄 Updating Agricultural mini-categories...\n");
    for (const subcat of agriculturalSubcats) {
      const subcatId = subcat._id.toString();
      console.log(`  → ${subcat.name} (${subcat.slug}) [ID: ${subcatId}]`);
      
      // Delete old mini-categories for this subcategory
      await db.collection("mini_subcategories").deleteMany({
        subcategoryId: subcatId
      });
      
      // Create new ones
      for (let i = 0; i < agriculturalMinis.length; i++) {
        const mini = agriculturalMinis[i];
        const result = await db.collection("mini_subcategories").insertOne({
          subcategoryId: subcatId,
          name: mini.name,
          slug: mini.slug,
          description: mini.description,
          icon: "",
          iconUrl: "",
          sortOrder: i,
          active: true,
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date()
        });
        console.log(`     ✅ ${mini.name}`);
      }
      console.log("");
    }
    
    // Final summary
    console.log("✅ Summary:");
    console.log(`   Commercial: 6 mini-categories per subcategory`);
    console.log(`   Agricultural: 8 mini-categories per subcategory\n`);
    
  } finally {
    await client.close();
  }
}

main().catch(console.error);

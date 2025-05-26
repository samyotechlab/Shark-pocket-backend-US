const addAllUsersToPurchaseTicket = async () => {
  const users = await User.find({
    name: { $exists: true, $ne: "" },
  });

  if (!users?.length) {
    console.log("No valid users found.");
    return;
  }

  console.log(`Found ${users?.length} valid users.`);

  const ticket_id = "6794805300962c41bc0fedb4";
  const game_id = "6794803700962c41bc0fedad";
  const now = Date.now();

  const purchases = users.map(user => ({
    user_id: user._id,
    ticket_id,
    game_id,
    transaction_id: Math.random().toString(36).substring(2, 10).toUpperCase(),
    created_at: now,
    updated_at: now,
    status: 1,
    ticket_price: Math.floor(Math.random() * 81) + 10, // Random price between 10 and 90
    entries: 0,
    isRefunded: 0,
    __v: 0,
  }));

  await PurchaseTicket.insertMany(purchases);
  console.log("All valid users added to purchaseticket.");
};

// addAllUsersToPurchaseTicket();
async function seedFinalScores() {
    try {
      // 1. Get 20 user IDs
      const users = await User.find({}, { projection: { _id: 1 } }).limit(40);
  
  
  
      // 2. Prepare 20 documents
      const now = Date.now();
      const sampleGameId = "678de8e8cea6005d3175d441";
      const sampleTicketId = "678df757ae39a428b31bfbd7";
  
      const documents = users.map((user, index) => ({
        created_at: now,
        updated_at: now,
        is_played: 0,
        winning_amount: 0,
        user_id: user._id,
        ticket_id: sampleTicketId,
        game_id: sampleGameId,
        score: 754.7 + index, // Optional: slight variation
        wrong_selection_score: 39.3,
        bonus_point_score: {
          bonusPoints: 75,
          superPoints: 30,
        },
        prime_number: {
          selected: 34,
          assignedScore: 10,
          score: 340,
        },
        super_number: {
          selected: 17,
          assignedScore: 5,
          score: 85,
        },
        double_digit: {
          selected: 29,
          assignedScore: 2,
          score: 58,
        },
        triple_digit: {
          selected: 38,
          assignedScore: 3,
          score: 114,
        },
        quadruple_digit: {
          selected: 23,
          assignedScore: 4,
          score: 92,
        },
        game_played_at: new Date("2025-01-07T10:49:21.833Z"),
        rank: index + 1,
      }));
  
      // 3. Insert all documents
      const result = await FinalScore.insertMany(documents);
  
      console.log(
        `✅ Inserted ${result.insertedCount} documents into FinalScore collection.`
      );
    } catch (err) {
      console.error("❌ Error seeding final scores:", err);
    }
  }
  // seedFinalScores();
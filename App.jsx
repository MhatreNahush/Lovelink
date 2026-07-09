import { useEffect, useState } from "react";
import { supabase } from "./supabaseClient";

const questions = [
  {
    id: "date",
    question: "What is your perfect date?",
    options: ["Movie night", "Fancy dinner", "Adventure day", "Cozy night in"],
  },
  {
    id: "love",
    question: "What makes you feel most loved?",
    options: ["Words", "Time together", "Gifts", "Physical affection"],
  },
  {
    id: "trip",
    question: "Where would you rather travel?",
    options: ["Beach", "Mountains", "Big city", "Road trip"],
  },
  {
    id: "conflict",
    question: "How do you handle arguments?",
    options: ["Talk immediately", "Take space", "Use humor", "Avoid it"],
  },
  {
    id: "gift",
    question: "What kind of gift do you like most?",
    options: ["Romantic", "Useful", "Funny", "Handmade"],
  },
  // --- 10 QUESTIONS ---
  {
    id: "loveLanguage",
    question: "What is your primary love language?",
    options: ["Words of Affirmation", "Quality Time", "Acts of Service", "Physical Touch"],
  },
  {
    id: "morning",
    question: "Are you a morning person or a night owl?",
    options: ["Early bird", "Night owl", "Both depending on day", "Neither (just tired)"],
  },
  {
    id: "loveStory",
    question: "What is your favorite movie genre to watch together?",
    options: ["Comedy / Rom-Com", "Horror / Thriller", "Sci-Fi / Action", "Documentary"],
  },
  {
    id: "food",
    question: "What's the go-to cuisine choice for takeout?",
    options: ["Italian / Pizza", "Asian (Sushi/Thai/Indian)", "Burgers / Mexican", "Healthy / Salad"],
  },
  {
    id: "dreamHome",
    question: "Where is your absolute dream place to live?",
    options: ["Quiet countryside", "Bustling city penthouse", "Beachfront house", "Charming suburb"],
  },
  {
    id: "animal",
    question: "What is your ideal pet situation?",
    options: ["Dogs all the way", "Cat person", "A mix of both", "No pets"],
  },
  {
    id: "money",
    question: "When it comes to finances, are you a saver or a spender?",
    options: ["Strict saver", "Spender (enjoy life)", "Balanced approach", "Varies wildly"],
  },
  {
    id: "social",
    question: "How would you describe your social battery?",
    options: ["Extroverted social butterfly", "Introverted homebody", "Ambivert (depends)", "Selectively social"],
  },
  {
    id: "loveExpression",
    question: "How do you usually express your love to your partner?",
    options: ["Random sweet texts", "Small physical touches", "Doing chores/favors", "Planning surprises"],
  },
  {
    id: "future",
    question: "What are you most excited to build together?",
    options: ["Travel memories", "A stable home/family", "Shared hobbies/projects", "Career & wealth"],
  }
];

function App() {
  const [session, setSession] = useState(null);
  const [page, setPage] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [roomCode, setRoomCode] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [answers, setAnswers] = useState({});
  const [gift, setGift] = useState({
    color: "",
    hobby: "",
    snack: "",
    budget: "",
    style: "",
  });

  const [loveParagraph, setLoveParagraph] = useState("");
  const [howWeMeet, setHowWeMeet] = useState("");

  const [partnerAnswers, setPartnerAnswers] = useState([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    getSession();

    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);

      if (session) {
        setPage("home");
      } else {
        setPage("login");
      }
    });

    return () => {
      data.subscription.unsubscribe();
    };
  }, []);

  async function getSession() {
    const { data } = await supabase.auth.getSession();
    setSession(data.session);

    if (data.session) {
      setPage("home");
    }
  }

  async function signUp() {
    setMessage("");

    const { error } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error) {
      setMessage(error.message);
    } else {
      setMessage("Account created. Check your email if confirmation is required.");
    }
  }

  async function signIn() {
    setMessage("");

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setMessage(error.message);
    }
  }

  async function signOut() {
    await supabase.auth.signOut();
  }

  function makeCode() {
    return "LOVE-" + Math.random().toString(36).substring(2, 8).toUpperCase();
  }

  async function createRoom() {
    const code = makeCode();

    const { error } = await supabase.from("rooms").insert({
      code: code,
      created_by: session.user.id,
    });

    if (error) {
      setMessage(error.message);
    } else {
      setRoomCode(code);
      setPage("quiz");
    }
  }

  async function joinRoom() {
    setMessage("");

    if (!roomCode) {
      setMessage("Please enter a couple code.");
      return;
    }

    const { data, error } = await supabase
      .from("rooms")
      .select("*")
      .eq("code", roomCode.toUpperCase())
      .single();

    if (error || !data) {
      setMessage("Room not found. Check the code again.");
    } else {
      setRoomCode(roomCode.toUpperCase());
      setPage("quiz");
    }
  }

  function handleAnswer(questionId, option) {
    setAnswers({
      ...answers,
      [questionId]: option,
    });
  }

  async function submitAnswers() {
    setMessage("");

    if (!displayName) {
      setMessage("Please enter your name.");
      return;
    }

    if (Object.keys(answers).length < questions.length) {
      setMessage("Please answer all multiple-choice questions.");
      return;
    }

    if (!loveParagraph.trim()) {
      setMessage("Please write a small paragraph about how you feel.");
      return;
    }

    // Updated word count validation logic for 20 to 80 words
    const wordsCount = howWeMeet.trim().split(/\s+/).filter(Boolean).length;
    if (wordsCount < 20 || wordsCount > 80) {
      setMessage(`Your 'How did you meet' answer must be between 20 and 80 words. (Current word count: ${wordsCount})`);
      return;
    }

    const { error } = await supabase.from("answers").upsert({
      room_code: roomCode,
      user_id: session.user.id,
      display_name: displayName,
      answers: { 
        ...answers, 
        custom_love_paragraph: loveParagraph, 
        custom_how_we_meet: howWeMeet 
      },
      gift: gift, 
    });

    if (error) {
      setMessage(error.message);
    } else {
      await loadResults();
      setPage("results");
    }
  }

  async function loadResults() {
    const { data, error } = await supabase
      .from("answers")
      .select("*")
      .eq("room_code", roomCode);

    if (error) {
      setMessage(error.message);
    } else {
      setPartnerAnswers(data);
    }
  }

  function calculateMatch() {
    if (partnerAnswers.length < 2) {
      return 0;
    }

    const person1 = partnerAnswers[0].answers;
    const person2 = partnerAnswers[1].answers;

    let matches = 0;

    questions.forEach((q) => {
      if (person1[q.id] === person2[q.id]) {
        matches++;
      }
    });

    return Math.round((matches / questions.length) * 100);
  }

  function matchMessage(score) {
    if (score >= 80) {
      return "You two are seriously in sync. This match is looking strong.";
    }
    if (score >= 50) {
      return "You have a sweet connection, with a few differences that make things interesting.";
    }
    return "You both seem different, but that can still make the relationship fun and balanced.";
  }

  const currentMeetWordCount = howWeMeet.trim().split(/\s+/).filter(Boolean).length;

  if (page === "login") {
    return (
      <div className="app">
        <div className="card">
          <h1>LoveLink</h1>
          <p>Create couple quizzes and digital gift ideas.</p>

          <input
            type="email"
            placeholder="Email"
            onChange={(e) => setEmail(e.value)}
          />

          <input
            type="password"
            placeholder="Password"
            onChange={(e) => setPassword(e.target.value)}
          />

          <button onClick={signIn}>Log In</button>
          <button className="secondary" onClick={signUp}>
            Create Account
          </button>

          {message && <p className="message">{message}</p>}
        </div>
      </div>
    );
  }

  if (page === "home") {
    return (
      <div className="app">
        <div className="card">
          <h1>LoveLink</h1>
          <p>Make a couple room, share the code, and compare your answers.</p>

          <button onClick={createRoom}>Create Couple Code</button>

          <div className="divider">or</div>

          <input
            placeholder="Enter couple code"
            value={roomCode}
            onChange={(e) => setRoomCode(e.target.value)}
          />

          <button onClick={joinRoom}>Join Couple Room</button>

          {roomCode && (
            <div className="codeBox">
              <p>Your couple code:</p>
              <h2>{roomCode}</h2>
            </div>
          )}

          <button className="secondary" onClick={signOut}>
            Log Out
          </button>

          {message && <p className="message">{message}</p>}
        </div>
      </div>
    );
  }

  if (page === "quiz") {
    return (
      <div className="app">
        <div className="wideCard">
          <h1>Couple Quiz</h1>
          <p>Room code: <strong>{roomCode}</strong></p>

          <input
            placeholder="Your name"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            style={{ marginBottom: "25px", padding: "10px", fontSize: "16px" }}
          />

          {questions.map((q) => (
            <div className="question" key={q.id}>
              <h3>{q.question}</h3>

              <div className="options">
                {q.options.map((option) => (
                  <button
                    key={option}
                    className={answers[q.id] === option ? "selected" : ""}
                    onClick={() => handleAnswer(q.id, option)}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>
          ))}

          <div className="written-sections" style={{ marginTop: "40px", borderTop: "1px solid #eee", paddingTop: "20px" }}>
            <h2>Express Your Love</h2>
            
            <div className="question">
              <h3>Write a paragraph telling your partner how you feel about them:</h3>
              <textarea
                placeholder="Share your heart here..."
                value={loveParagraph}
                onChange={(e) => setLoveParagraph(e.target.value)}
                style={{ width: "100%", height: "120px", padding: "10px", borderRadius: "6px", border: "1px solid #ccc", fontFamily: "inherit" }}
              />
            </div>

            <div className="question" style={{ marginTop: "20px" }}>
              <h3>How did you guys meet? (Keep it between 20 to 80 words)</h3>
              <textarea
                placeholder="Tell your story of how your paths crossed..."
                value={howWeMeet}
                onChange={(e) => setHowWeMeet(e.target.value)}
                style={{ width: "100%", height: "100px", padding: "10px", borderRadius: "6px", border: "1px solid #ccc", fontFamily: "inherit" }}
              />
              <p style={{ fontSize: "12px", color: (currentMeetWordCount >= 20 && currentMeetWordCount <= 80) ? "green" : "orange", marginTop: "5px" }}>
                Word count: {currentMeetWordCount} / Words required: 20-80
              </p>
            </div>
          </div>

          <div className="gift-designer-section" style={{ marginTop: "40px", marginBottom: "30px", borderTop: "1px solid #eee", paddingTop: "20px" }}>
            <h2>A Special Gift </h2>
            <iframe 
              src="https://think-of-you.vercel.app/" 
              title="Digital Gift Designer"
              style={{ 
                width: "100%", 
                height: "600px", 
                border: "none", 
                borderRadius: "8px",
                background: "#fff",
                boxShadow: "0 2px 8px rgba(0,0,0,0.05)"
              }}
            />
          </div>

          <button onClick={submitAnswers} style={{ marginTop: "20px", width: "100%", padding: "12px", fontSize: "16px" }}>
            Submit Answers
          </button>

          {message && <p className="message" style={{ marginTop: "15px", color: "red" }}>{message}</p>}
        </div>
      </div>
    );
  }

  if (page === "results") {
    const score = calculateMatch();

    return (
      <div className="app">
        <div className="wideCard">
          <h1>Couple Results</h1>

          {partnerAnswers.length < 2 ? (
            <>
              <p>Your answers are saved. Send this code to your partner:</p>
              <div className="codeBox">
                <h2>{roomCode}</h2>
              </div>
              <p>Once your partner submits, come back and refresh results.</p>
              <button onClick={loadResults}>Refresh Results</button>
            </>
          ) : (
            <>
              <h2>{score}% Match</h2>
              <p>{matchMessage(score)}</p>

              <div className="resultsGrid">
                {partnerAnswers.map((person) => (
                  <div className="giftCard" key={person.id} style={{ border: "1px solid #ddd", padding: "20px", borderRadius: "8px", marginBottom: "20px" }}>
                    <h2>{person.display_name}</h2>

                    <div style={{ background: "#f9f9f9", padding: "15px", borderRadius: "6px", marginBottom: "15px" }}>
                      <h4 style={{ margin: "0 0 5px 0", color: "#e91e63" }}>How they feel about you:</h4>
                      <p style={{ fontStyle: "italic", margin: 0 }}>"{person.answers?.custom_love_paragraph || "No response written."}"</p>
                      
                      <h4 style={{ margin: "15px 0 5px 0", color: "#2196f3" }}>How they remember you met:</h4>
                      <p style={{ margin: 0 }}>"{person.answers?.custom_how_we_meet || "No response written."}"</p>
                    </div>

                    <h3>Quiz Choices</h3>
                    {questions.map((q) => (
                      <p key={q.id} style={{ fontSize: "14px" }}>
                        <strong>{q.question}</strong>
                        <br />
                        <span style={{ color: "#555" }}>{person.answers[q.id] || "Skipped"}</span>
                      </p>
                    ))}

                    <h3>Gift Selection</h3>
                    <p>Check out your partner's custom design over on the external link!</p>
                  </div>
                ))}
              </div>
            </>
          )}

          <button onClick={() => setPage("home")}>Back Home</button>
        </div>
      </div>
    );
  }
}

export default App;
from flask import Flask, jsonify, request 
from score import Score
from leaderboard import Leaderboard
from flask_cors import CORS

app = Flask(__name__)# Create the Flask application object
CORS(app, origins=["https://gts-puck-it.onrender.com"])# Allow requests from the deployed frontend
score = Score("scores.json")# Create a Score object to manage game scores
leaderboard = Leaderboard("leaderboard.json")# Create a Leaderboard object to manage player rankings

@app.route("/get_scores", methods=["GET"])
def get_scores(): #this is the API for getting scores from JSON, like loading the information
    loaded_scores = score.load_scores()
    return jsonify(loaded_scores)# Send the scores to the frontend in JSON format

@app.route("/start_game", methods=["POST"])
def start_game(): #this is the API for starting game and send information to JSON
    get_name = request.json
    new_game = score.set_players(get_name["name_1"], get_name["name_2"])# Initialize the game with both player names
    return jsonify(new_game)

@app.route("/update_score", methods=["POST"])
def update_score(): #this is the API for updating game scores and sending information to JSON
    data = score.load_scores()
    goal = request.json

    if data["game_finished"] == True: # Prevent score updates after the game has finished
        return jsonify({"message": "GAME ALREADY FINISHED"}), 409 # Return HTTP 409 if the game is already finished
    update_score = score.update_scores(goal["player"])
    return jsonify(update_score)

@app.route("/end_game", methods=["POST"])
def end_game(): #this is the API for ending game and getting winner, updating leaderboard for the game
    data = score.load_scores()

    if data["game_finished"] == True: # Prevent duplicate processing of the match results
        return jsonify({"Message": "GAME IS ALREADY FINISHED"}), 409
    
    winner = score.get_winner() # Determine the winner of the match
    leaderboard.update_leaderboard( # Update the leaderboard using player names and scores  
        data["player_1"]["name"],
        data["player_2"]["name"],
        data["player_1"]["score"],
        data["player_2"]["score"]
    )

    data["game_finished"] = True # Mark the game as finished
    score.save_scores(data)# Save the final game data to the JSON file
    return jsonify({"Winner":winner})

@app.route("/leaderboard", methods=["GET"])# API for retrieving the leaderboard
def get_leaderboard():
    ranks = leaderboard.get_ranking()

    return jsonify(ranks)


if __name__ == "__main__":
    app.run(debug=True)# Start the Flask server in debug mode

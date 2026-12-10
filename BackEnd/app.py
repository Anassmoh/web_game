from flask import Flask, jsonify, request
from score import Score
from leaderboard import Leaderboard
from flask_cors import CORS

app = Flask(__name__)
CORS(app, origins=["https://gts-puck-it.onrender.com"])
score = Score("scores.json")
leaderboard = Leaderboard("leaderboard.json")

@app.route("/get_scores", methods=["GET"])
def get_scores(): #this is the API for getting scores from JSON, like loading the information
    loaded_scores = score.load_scores()
    return jsonify(loaded_scores)

@app.route("/start_game", methods=["POST"])
def start_game(): #this is the API for starting game and send information to JSON
    get_name = request.json
    new_game = score.set_players(get_name["name_1"], get_name["name_2"])
    return jsonify(new_game)

@app.route("/update_score", methods=["POST"])
def update_score(): #this is the API for updating game scores and sending information to JSON
    data = score.load_scores()
    goal = request.json

    if data["game_finished"] == True:
        return jsonify({"message": "GAME ALREADY FINISHED"}), 409
    update_score = score.update_scores(goal["player"])
    return jsonify(update_score)

@app.route("/end_game", methods=["POST"])
def end_game(): #this is the API for ending game and getting winner, updating leaderboard for the game
    data = score.load_scores()

    if data["game_finished"] == True:
        return jsonify({"Message": "GAME IS ALREADY FINISHED"}), 409
    
    winner = score.get_winner()
    leaderboard.update_leaderboard(
        data["player_1"]["name"],
        data["player_2"]["name"],
        data["player_1"]["score"],
        data["player_2"]["score"]
    )

    data["game_finished"] = True
    score.save_scores(data)#Showing winner
    return jsonify({"Winner":winner})

@app.route("/leaderboard", methods=["GET"])
def get_leaderboard():#this API is for getting leaderboard
    ranks = leaderboard.get_ranking()

    return jsonify(ranks)


if __name__ == "__main__":
    app.run(debug=True)

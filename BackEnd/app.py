from flask import Flask, jsonify, request
from score import Score

app = Flask(__name__)
score = Score("scores.json")

@app.route("/get_scores", methods=["GET"])
def get_scores():
    loaded_scores = score.load_scores()
    return jsonify(loaded_scores)

@app.route("/start_game", methods=["POST"])
def start_game():
    get_name = request.json
    new_game = score.set_players(get_name["name_1"], get_name["name_2"])
    return jsonify(new_game)

@app.route("/update_score", methods=["POST"])
def update_score():
    goal = request.json
    update_score = score.update_scores(goal["player"])
    return jsonify(update_score)



if __name__ == "__main__":
    app.run(debug=True)
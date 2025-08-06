from flask import Flask, render_template, request, redirect, url_for
from pymongo import MongoClient

app = Flask(__name__)

# MongoDB connection setup
client = MongoClient("mongodb://localhost:27017/")
db = client['calculator_app']
calc_coll = db['calculations']
temp_coll = db['temperature']
curr_coll = db['currency']

# BASIC CALCULATOR ("123")
@app.route("/", methods=["GET", "POST"])
def index():
    display = "0"
    calc_expr = ""
    if request.method == "POST":
        button = request.form.get("button")
        expr = request.form.get("expression", "")
        if button == "AC":
            calc_expr = ""
            display = "0"
        elif button == "[+/-]":
            if expr and expr != "0":
                if expr.startswith("-"):
                    calc_expr = expr[1:]
                else:
                    calc_expr = "-" + expr
                display = calc_expr
            else:
                calc_expr = expr
                display = expr
        elif button == "=":
            try:
                display = str(eval(expr))
                calc_coll.insert_one({"expression": expr, "result": display})
                calc_expr = ""
            except:
                display = "Error"
                calc_expr = ""
        elif button == "%":
            try:
                display = str(float(expr) / 100)
                calc_expr = display
            except:
                display = "Error"
                calc_expr = ""
        else:
            if expr == "0":
                calc_expr = button
            else:
                calc_expr = expr + button
            display = calc_expr
    else:
        calc_expr = ""
        display = "0"
    recent = list(calc_coll.find().sort("_id", -1).limit(3))
    return render_template(
        "index.html", display=display, expr=calc_expr,
        recent=recent, sel='basic'
    )

# TEMPERATURE CONVERTER
@app.route("/temperature", methods=["GET", "POST"])
def temperature():
    value = ""
    from_unit = "C"
    to_unit = "F"
    result = ""
    if request.method == "POST":
        value = request.form.get("value", "")
        from_unit = request.form.get("from_unit", "C")
        to_unit = request.form.get("to_unit", "F")
        try:
            val = float(value)
            conv = val
            if from_unit == "C":
                if to_unit == "F":
                    conv = val * 9/5 + 32
                elif to_unit == "K":
                    conv = val + 273.15
            elif from_unit == "F":
                if to_unit == "C":
                    conv = (val - 32) * 5/9
                elif to_unit == "K":
                    conv = (val - 32) * 5/9 + 273.15
            elif from_unit == "K":
                if to_unit == "C":
                    conv = val - 273.15
                elif to_unit == "F":
                    conv = (val - 273.15) * 9/5 + 32
            result = f"{conv:.2f}"
            temp_coll.insert_one({
                "from": f"{value} {from_unit}",
                "to": f"{result} {to_unit}"
            })
        except:
            result = "Error"
    recent = list(temp_coll.find().sort("_id", -1).limit(3))
    return render_template(
        "temperature.html",
        value=value, from_unit=from_unit, to_unit=to_unit,
        result=result, recent=recent, sel='temp'
    )

# CURRENCY CONVERTER
@app.route("/currency", methods=["GET", "POST"])
def currency():
    amount = ""
    from_cur = "USD"
    to_cur = "INR"
    result = ""
    # Example rates for demo (typically fetch from an API)
    rates = {
        "USD": 1.00,
        "INR": 83.50,
        "EUR": 0.92,
        "GBP": 0.78,
        "JPY": 157.20
    }
    if request.method == "POST":
        amount = request.form.get("amount", "")
        from_cur = request.form.get("from_cur", "USD")
        to_cur = request.form.get("to_cur", "INR")
        try:
            val = float(amount)
            usd = val / rates[from_cur]
            converted = usd * rates[to_cur]
            result = f"{converted:.2f}"
            curr_coll.insert_one({
                "from": f"{amount} {from_cur}",
                "to": f"{result} {to_cur}"
            })
        except:
            result = "Error"
    recent = list(curr_coll.find().sort("_id", -1).limit(3))
    return render_template(
        "currency.html",
        amount=amount, from_cur=from_cur, to_cur=to_cur,
        result=result, recent=recent, sel='currency'
    )

if __name__ == "__main__":
    app.run(debug=True)

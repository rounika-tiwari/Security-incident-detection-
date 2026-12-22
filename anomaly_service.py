from flask import Flask, request, jsonify
from flask_cors import CORS
import numpy as np
import os

app = Flask(name)
CORS(app)

@app.route('/health', methods=['GET'])
def health():
return jsonify({'status': 'ok', 'service': 'CaseTrack ML Service'})

@app.route('/api/score', methods=['POST'])
def score_incident():
try:
data = request.get_json(force=True)
failed_logins = float(data.get('failed_logins', 0))
packet_rate = float(data.get('packet_rate', 0))
unique_ports = float(data.get('unique_ports', 1))

    raw_score = (failed_logins * 1.4) + (packet_rate * 0.6) + (unique_ports * 2.2)
    confidence = int(np.clip(raw_score, 15, 99))

    severity = (
        'Critical' if confidence >= 85
        else 'High' if confidence >= 70
        else 'Medium' if confidence >= 45
        else 'Low'
    )

    return jsonify({
        'confidence': confidence,
        'severity': severity,
        'is_anomaly': confidence >= 60
    })
except Exception as e:
    return jsonify({'error': str(e)}), 400


if name == 'main':
port = int(os.environ.get('PORT', 5001))
app.run(host='0.0.0.0', port=port, debug=True)
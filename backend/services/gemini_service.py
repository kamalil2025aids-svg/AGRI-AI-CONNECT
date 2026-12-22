import os
import requests

def get_ai_prediction(prompt):
    api_key = os.environ.get('GEMINI_API_KEY')
    if not api_key:
        return "DEMO MODE: Gemini API key not configured. Mock response: Based on seasonal trends, expect a 15% price increase."

    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key={api_key}"
    
    payload = {
        "contents": [{"parts": [{"text": prompt}]}]
    }
    
    try:
        response = requests.post(url, json=payload)
        data = response.json()
        if 'candidates' in data and len(data['candidates']) > 0:
            return data['candidates'][0]['content']['parts'][0]['text']
        return "AI Response could not be parsed."
    except Exception as e:
        print(f"Error calling Gemini: {e}")
        return "Error connecting to AI service."

def get_seasonal_advice(crop, location, season):
    prompt = f"Act as an AI agricultural advisor for India. Give seasonal advice for {crop} in {location} during {season}. Include current season suitability, expected demand, and next season outlook. Keep it concise."
    return get_ai_prediction(prompt)

def get_negotiation_tips(crop, current_price, asking_price, buyer_offer):
    prompt = f"Act as a market linkage assistant. The current market price for {crop} is {current_price}. The producer wants {asking_price} but the buyer is offering {buyer_offer}. Provide 3 short negotiation tips."
    return get_ai_prediction(prompt)

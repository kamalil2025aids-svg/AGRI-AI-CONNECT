import unittest
import json
from datetime import date, timedelta
from app import app
from models.schema import (
    db, HarvestPrediction, WasteRecoveryRecommendation,
    FarmSimulationResult, UnsoldStockMatch, ProductQualityReport,
    BuyerIntentScore, FestivalEvent, Conversation, Message
)

class Advanced6AITestSuite(unittest.TestCase):
    def setUp(self):
        self.app = app
        self.client = self.app.test_client()
        self.ctx = self.app.app_context()
        self.ctx.push()

    def tearDown(self):
        self.ctx.pop()

    # ---------------------------------------------------------
    # FEATURE 1: SMART HARVEST TIMING PREDICTOR
    # ---------------------------------------------------------
    def test_01_harvest_predict_endpoint(self):
        res = self.client.post('/api/harvest/predict', json={
            'crop_name': 'Banana',
            'variety': 'Robusta',
            'stage': 'maturation',
            'area_acres': 2.0,
            'location': 'Pollachi, Coimbatore',
            'producer_id': 15
        })
        self.assertEqual(res.status_code, 200)
        data = res.get_json()
        self.assertTrue(data['success'])
        pred = data['prediction']
        self.assertEqual(pred['crop_name'], 'Banana')
        self.assertIn('estimated_harvest_start', pred)
        self.assertGreater(pred['expected_yield_kg'], 0)
        self.assertGreaterEqual(pred['maturity_percentage'], 0.0)

    def test_02_harvest_upcoming_buyer_discovery(self):
        res = self.client.get('/api/harvest/upcoming?crop=banana')
        self.assertEqual(res.status_code, 200)
        data = res.get_json()
        self.assertTrue(data['success'])
        self.assertIsInstance(data['upcoming_harvests'], list)

    # ---------------------------------------------------------
    # FEATURE 2: CROP WASTE-TO-PROFIT ADVISOR
    # ---------------------------------------------------------
    def test_03_waste_analyze_endpoint(self):
        res = self.client.post('/api/waste/analyze', json={
            'product_name': 'Tomato',
            'quantity': 500,
            'quality_grade': 'Grade B (Lower Quality)',
            'storage_condition': 'Ambient Room Storage',
            'producer_id': 15
        })
        self.assertEqual(res.status_code, 200)
        data = res.get_json()
        self.assertTrue(data['success'])
        w = data['waste_analysis']
        self.assertEqual(w['product_name'], 'Tomato')
        self.assertGreater(w['estimated_recovery_value'], 0)
        self.assertGreaterEqual(w['confidence'], 0.70)
        self.assertIsInstance(w['alternative_options'], list)
        self.assertIsInstance(w['potential_buyers'], list)

    def test_04_waste_surplus_marketplace(self):
        res = self.client.get('/api/waste/surplus-marketplace')
        self.assertEqual(res.status_code, 200)
        data = res.get_json()
        self.assertTrue(data['success'])
        self.assertIsInstance(data['surplus_lots'], list)

    # ---------------------------------------------------------
    # FEATURE 3: WHAT-IF FARM SIMULATOR
    # ---------------------------------------------------------
    def test_05_farm_simulator_run(self):
        res = self.client.post('/api/simulator/run', json={
            'crop_name': 'Tomato',
            'cultivation_area_acres': 1.0,
            'market_location': 'Coimbatore APMC Mandi',
            'user_role': 'producer'
        })
        self.assertEqual(res.status_code, 200)
        data = res.get_json()
        self.assertTrue(data['success'])
        sim = data['simulation']
        self.assertEqual(sim['crop_name'], 'Tomato')
        self.assertGreater(sim['baseline_revenue'], 0)
        self.assertGreater(sim['baseline_profit'], 0)
        self.assertGreater(sim['break_even_price'], 0)
        self.assertIn('scenarios', sim)
        self.assertGreaterEqual(len(sim['scenarios']), 4)

    def test_06_simulator_benchmarks(self):
        res = self.client.get('/api/simulator/benchmarks')
        self.assertEqual(res.status_code, 200)
        data = res.get_json()
        self.assertTrue(data['success'])
        self.assertIn('Tomato', data['crops'])
        self.assertIn('Banana', data['crops'])
        self.assertIn('Beetroot', data['crops'])

    # ---------------------------------------------------------
    # FEATURE 4: UNSOLD STOCK RESCUE SYSTEM
    # ---------------------------------------------------------
    def test_07_unsold_stock_listings(self):
        res = self.client.get('/api/stock/unsold')
        self.assertEqual(res.status_code, 200)
        data = res.get_json()
        self.assertTrue(data['success'])
        self.assertIsInstance(data['unsold_stock'], list)

    def test_08_unsold_stock_matches_and_contact(self):
        res = self.client.get('/api/stock/matches?crop=Mango&quantity=500&price=18')
        self.assertEqual(res.status_code, 200)
        data = res.get_json()
        self.assertTrue(data['success'])
        matches = data['matches']
        self.assertIn('matching_buyers', matches)
        self.assertGreater(len(matches['matching_buyers']), 0)

        # Test direct chat initiation
        contact_res = self.client.post('/api/stock/matches/1/contact', json={
            'buyer_id': 32,
            'producer_id': 15,
            'product_id': 1,
            'message': 'Hi! 500 kg Mango Grade B ready for pickup at special discount.'
        })
        self.assertEqual(contact_res.status_code, 200)
        c_data = contact_res.get_json()
        self.assertTrue(c_data['success'])
        self.assertIn('conversation_id', c_data)

    # ---------------------------------------------------------
    # FEATURE 5: AUTO QUALITY GRADING & FAIR PRICE
    # ---------------------------------------------------------
    def test_09_auto_quality_grading_endpoint(self):
        res = self.client.post('/api/quality/grade', json={
            'crop_name': 'Tomato',
            'producer_id': 15
        })
        self.assertEqual(res.status_code, 200)
        data = res.get_json()
        self.assertTrue(data['success'])
        q = data['quality_report']
        self.assertEqual(q['crop_name'], 'Tomato')
        self.assertIn(q['grade'], ['Grade A', 'Grade B', 'Grade C'])
        self.assertGreaterEqual(q['confidence'], 0.80)
        self.assertGreater(q['fair_price_max'], q['fair_price_min'])
        self.assertIn('size_score', q)
        self.assertIn('appearance_score', q)

    def test_10_quality_reports_history(self):
        res = self.client.get('/api/quality/reports')
        self.assertEqual(res.status_code, 200)
        data = res.get_json()
        self.assertTrue(data['success'])
        self.assertIsInstance(data['reports'], list)

    # ---------------------------------------------------------
    # FEATURE 6: BUYER INTENT & PURCHASE PREDICTION
    # ---------------------------------------------------------
    def test_11_buyer_intent_insights(self):
        res = self.client.get('/api/buyer-intent/insights')
        self.assertEqual(res.status_code, 200)
        data = res.get_json()
        self.assertTrue(data['success'])
        self.assertIn('intent_insights', data)
        self.assertIn('top_interested_buyers', data)
        self.assertIn('smart_recommendations', data)

    def test_12_buyer_intent_recommendations(self):
        res = self.client.get('/api/buyer-intent/recommendations')
        self.assertEqual(res.status_code, 200)
        data = res.get_json()
        self.assertTrue(data['success'])
        self.assertIn('trending_categories', data)
        self.assertIn('suggested_producers', data)

    # ---------------------------------------------------------
    # FESTIVAL CALENDAR VERIFICATION
    # ---------------------------------------------------------
    def test_13_festival_calendar_upcoming(self):
        res = self.client.get('/api/festivals?state=Tamil%20Nadu')
        self.assertEqual(res.status_code, 200)
        data = res.get_json()
        self.assertTrue(data['success'])
        self.assertGreater(data['count'], 0)
        for fest in data['festivals']:
            self.assertIn('days_remaining', fest)
            self.assertIn('countdown_text', fest)

if __name__ == '__main__':
    unittest.main()


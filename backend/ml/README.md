# Auto-allocation ML pipeline

```
cd backend/ml
pip install pandas numpy scikit-learn
python generate_dataset.py          # -> data/task_assignment_dataset.csv (6000 rows by default)
python train_model.py               # -> model/task_matcher_model.json + model/metrics.json
```

The backend loads `model/task_matcher_model.json` and `skill_lexicon.json` at startup, so after retraining
just restart the backend. No Python is needed at runtime.

If you change feature logic in `common.py`, mirror it in `backend/src/ml/taskMatcher.ts`.
To use real data later, export your `TaskAssignment` history in the same CSV columns and re-run `train_model.py`.

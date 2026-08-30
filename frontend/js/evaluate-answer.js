/* =====================================
   STATE
===================================== */

let uploadedFiles = {
  qp: null,
  as: null,
};

/* =====================================
   FILE UPLOAD HANDLING
===================================== */

function formatFileSize(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

function handleFileSelect(type, file) {
  uploadedFiles[type] = file;

  const emptyEl = document.getElementById(type + 'Empty');
  const filledEl = document.getElementById(type + 'Filled');
  const cardEl = document.getElementById(type + 'Card');
  const nameEl = document.getElementById(type + 'Name');
  const metaEl = document.getElementById(type + 'Meta');

  nameEl.textContent = file.name;
  metaEl.textContent = formatFileSize(file.size);

  emptyEl.classList.add('hidden');
  filledEl.classList.remove('hidden');
  cardEl.classList.add('filled');

  // Update tag preview shown on step 2
  const tagEl = document.getElementById(type + 'Tag');
  if (tagEl) tagEl.textContent = file.name;

  document.getElementById('uploadError').classList.add('hidden');
}

function resetUpload(type) {
  uploadedFiles[type] = null;

  document.getElementById(type + 'Empty').classList.remove('hidden');
  document.getElementById(type + 'Filled').classList.add('hidden');
  document.getElementById(type + 'Card').classList.remove('filled');
  document.getElementById(type + 'Input').value = '';
}

document.getElementById('qpInput').addEventListener('change', (e) => {
  if (e.target.files.length) handleFileSelect('qp', e.target.files[0]);
});

document.getElementById('asInput').addEventListener('change', (e) => {
  if (e.target.files.length) handleFileSelect('as', e.target.files[0]);
});

/* =====================================
   STEP NAVIGATION
===================================== */

function goStep(n) {
  [1, 2, 3, 4].forEach((i) => document.getElementById('step' + i).classList.add('hidden'));

  document.getElementById('step' + n).classList.remove('hidden');

  if (n === 3) {
    runEvaluation();
  }
}

function tryGoStep(n) {
  // Step 1 -> Step 2 requires both files uploaded
  if (n === 2) {
    if (!uploadedFiles.qp || !uploadedFiles.as) {
      document.getElementById('uploadError').classList.remove('hidden');
      return;
    }
  }

  goStep(n);
}

/* =====================================
   EVALUATION SIMULATION
   Replace runEvaluation() with a real
   call to POST /api/student/evaluate-answer-sheet
===================================== */

function runEvaluation() {
  const messages = [
    'Reading question paper…',
    'Reading answer sheet…',
    'Matching answers to questions…',
    'Scoring responses…',
  ];

  const textEl = document.getElementById('evaluatingText');
  let i = 0;

  textEl.textContent = messages[0];

  const interval = setInterval(() => {
    i++;
    if (i < messages.length) {
      textEl.textContent = messages[i];
    }
  }, 700);

  // Simulated API call — swap this block for a real fetch()
  setTimeout(() => {
    clearInterval(interval);

    const subject = document.getElementById('subjectSelect').value;
    const examType = document.getElementById('examTypeSelect').value;
    document.getElementById('resultSubjectTitle').textContent =
      subject + ' · ' + examType.toLowerCase();

    // Toggle this to simulate a failed evaluation instead
    const evaluationSucceeded = true;

    if (evaluationSucceeded) {
      document.getElementById('resultSuccess').classList.remove('hidden');
      document.getElementById('resultError').classList.add('hidden');
    } else {
      document.getElementById('resultSuccess').classList.add('hidden');
      document.getElementById('resultError').classList.remove('hidden');
    }

    goStep(4);
  }, messages.length * 700 + 300);
}

/*
  Example real integration:

  async function runEvaluation() {
    const formData = new FormData();
    formData.append('question_paper', uploadedFiles.qp);
    formData.append('answer_sheet', uploadedFiles.as);
    formData.append('subject', document.getElementById('subjectSelect').value);
    formData.append('exam_type', document.getElementById('examTypeSelect').value);
    formData.append('total_marks', document.getElementById('totalMarksInput').value);

    try {
      const response = await fetch(`${API_BASE_URL}/api/student/evaluate-answer-sheet`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${localStorage.getItem('access_token')}` },
        body: formData,
      });

      const data = await response.json();

      if (response.ok) {
        renderScorecard(data);
      } else {
        showEvaluationError();
      }
    } catch (error) {
      showEvaluationError();
    }

    goStep(4);
  }
*/

/* =====================================
   RESET FOR NEW EVALUATION
===================================== */

function newEvaluation() {
  resetUpload('qp');
  resetUpload('as');
  document.getElementById('uploadError').classList.add('hidden');
  goStep(1);
}
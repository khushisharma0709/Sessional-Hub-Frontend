// Currently available subject
let selectedSubject = 'Operating System';


// ===============================
// SUBJECT SELECTION
// ===============================

document.querySelectorAll('.subject-card').forEach((card) => {

  card.addEventListener('click', () => {

    // Only Operating System is available
    if (card.dataset.s !== 'Operating System') {

      alert(
        '🚧 This subject is under development. Currently only Operating System is available.'
      );

      return;
    }

    // Remove selection from all cards
    document.querySelectorAll('.subject-card').forEach((c) => {
      c.classList.remove('selected');
    });

    // Select clicked card
    card.classList.add('selected');

    // Save selected subject
    selectedSubject = card.dataset.s;
  });

});


// ===============================
// SHOW / HIDE TOPICS
// ===============================

function toggleTopics(id, show) {

  document
    .getElementById(id)
    .classList
    .toggle('hidden', !show);

}


// ===============================
// GET SELECTED TOPICS
// ===============================

function getSelectedTopics() {

  const selectedTopics = [];

  // Find all topic checkboxes
  const topicCheckboxes = document.querySelectorAll(
    '.topics-list input[type="checkbox"]'
  );

  topicCheckboxes.forEach((checkbox) => {

    if (checkbox.checked) {

      const label = document.querySelector(
        `label[for="${checkbox.id}"]`
      );

      if (label) {
        selectedTopics.push(label.textContent.trim());
      }

    }

  });

  return selectedTopics;
}


// ===============================
// UPDATE STEP 3
// ===============================

function updateStep3() {

  const selectedTopics = getSelectedTopics();

  // Subject + topic count
  document.getElementById('selectedSubjectInfo').textContent =
    `${selectedSubject} · ${selectedTopics.length} topics selected`;


  // Container for topic tags
  const tagsContainer =
    document.getElementById('selectedTopicsTags');

  // Clear old topics
  tagsContainer.innerHTML = '';


  // Create tags dynamically
  selectedTopics.forEach((topic) => {

    const tag = document.createElement('span');

    tag.className = 'tag';

    tag.textContent = topic;

    tagsContainer.appendChild(tag);

  });

}


// ===============================
// STEP NAVIGATION
// ===============================

function goStep(n) {

  [1, 2, 3, 4].forEach((i) => {

    document
      .getElementById('step' + i)
      .classList
      .add('hidden');

  });


  document
    .getElementById('step' + n)
    .classList
    .remove('hidden');


  // Step 2
  if (n === 2) {

    document.getElementById('subjectLabel').textContent =
      selectedSubject;

  }


  // Step 3
  if (n === 3) {

    updateStep3();

  }

}
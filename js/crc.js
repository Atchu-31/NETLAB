
// CRC Error Detection Lab
// Modulo-2 division uses XOR instead of ordinary subtraction.

const dataInput = document.querySelector('#dataInput');
const generatorInput = document.querySelector('#generatorInput');
const inputError = document.querySelector('#inputError');
const calculateBtn = document.querySelector('#calculateBtn');
const exampleBtn = document.querySelector('#exampleBtn');
const senderOutput = document.querySelector('#senderOutput');
const remainderOutput = document.querySelector('#remainderOutput');
const codewordOutput = document.querySelector('#codewordOutput');
const dataLength = document.querySelector('#dataLength');
const crcLength = document.querySelector('#crcLength');
const divisionOutput = document.querySelector('#divisionOutput');
const bitCheckboxes = document.querySelector('#bitCheckboxes');
const flipSelectedBitsBtn = document.querySelector('#flipSelectedBitsBtn');
const clearBitSelectionBtn = document.querySelector('#clearBitSelectionBtn');
const flipFeedback = document.querySelector('#flipFeedback');
const burstInfo = document.querySelector('#burstInfo');
const sendCorruptBtn = document.querySelector('#sendCorruptBtn');
const resetBtn = document.querySelector('#resetBtn');
const channelOutput = document.querySelector('#channelOutput');
const receiverStatus = document.querySelector('#receiverStatus');
const receiverTitle = document.querySelector('#receiverTitle');
const receiverMessage = document.querySelector('#receiverMessage');

let currentData = '';
let currentGenerator = '';
let currentRemainder = '';
let currentCodeword = '';
let receivedBits = '';
let divisionTrace = [];

// Tracks positions that currently differ from the original codeword.
let errorPositions = new Set();
let hasTransmitted = false;

function xorBits(left, right) {
  return left.split('').map((bit, index) =>
    bit === right[index] ? '0' : '1'
  ).join('');
}

function validateInputs(data, generator) {
  if (!data || !/^[01]+$/.test(data))
    return 'Data must contain only 0 and 1.';

  if (!generator || !/^[01]+$/.test(generator))
    return 'Generator must contain only 0 and 1.';

  if (generator.length < 2)
    return 'Generator must contain at least 2 bits.';

  if (generator[0] !== '1' || generator[generator.length - 1] !== '1')
    return 'Generator must start and end with 1.';

  return '';
}

// Modulo-2 binary division.
function divideModulo2(bitString, generator) {
  const width = generator.length;
  const working = bitString.split('');
  const trace = [];

  for (let i = 0; i <= bitString.length - width; i++) {
    if (working[i] === '1') {
      const before = working.join('');
      const segmentBefore = working.slice(i, i + width).join('');
      const xorResult = xorBits(segmentBefore, generator);

      for (let j = 0; j < width; j++) {
        working[i + j] = xorResult[j];
      }

      trace.push({
        position: i + 1,
        before,
        segmentBefore,
        generator,
        xorResult,
        after: working.join(''),
        action: 'XOR'
      });
    } else {
      trace.push({
        position: i + 1,
        before: working.join(''),
        segmentBefore: working.slice(i, i + width).join(''),
        generator,
        xorResult: null,
        after: working.join(''),
        action: 'SKIP'
      });
    }
  }

  return {
    remainder: working.slice(-(width - 1)).join(''),
    trace
  };
}

function renderDivision(trace, remainder) {
  if (!trace.length) {
    divisionOutput.textContent = 'No division steps to display.';
    divisionOutput.className = 'empty-state';
    return;
  }

  divisionOutput.className = 'division-steps';
  divisionOutput.replaceChildren();

  trace.forEach((step, index) => {
    const item = document.createElement('div');
    item.className = 'division-step';

    const heading = document.createElement('div');
    heading.className = 'division-step-head';

    const stepName = document.createElement('span');
    stepName.textContent = `STEP ${index + 1}`;

    const action = document.createElement('span');
    action.textContent = step.action === 'XOR'
      ? `XOR at bit ${step.position}`
      : 'Leading bit 0 · skip';

    heading.append(stepName, action);
    item.append(heading);

    const current = document.createElement('code');
    current.textContent = `Current: ${step.before}`;
    item.append(current);

    if (step.action === 'XOR') {
      const xorLine = document.createElement('code');
      xorLine.className = 'xor-line';
      xorLine.textContent =
        `Window:  ${step.segmentBefore}\n` +
        `Generator: ${step.generator}\n` +
        `XOR:     ${step.xorResult}`;
      item.append(xorLine);
    } else {
      const skipped = document.createElement('code');
      skipped.textContent = 'No XOR performed at this position.';
      item.append(skipped);
    }

    const after = document.createElement('code');
    after.textContent = `Result:  ${step.after}`;
    item.append(after);

    divisionOutput.append(item);
  });

  const result = document.createElement('div');
  result.className = 'status-box success';

  const title = document.createElement('strong');
  title.textContent = `Final remainder: ${remainder}`;

  const message = document.createElement('p');
  message.textContent =
    'Take the final generator-length-minus-one bits as the CRC remainder.';

  result.append(title, message);
  divisionOutput.append(result);
}

function setError(message) {
  inputError.textContent = message;
  dataInput.setAttribute('aria-invalid', message ? 'true' : 'false');
  generatorInput.setAttribute('aria-invalid', message ? 'true' : 'false');
}

function getSelectedPositions() {
  return [...bitCheckboxes.querySelectorAll('input:checked')]
    .map(checkbox => Number(checkbox.value));
}

// Button states.
function updateActionButtons() {
  const hasSelection = getSelectedPositions().length > 0;

  // Do not allow flipping after transmission.
  flipSelectedBitsBtn.disabled =
    !currentCodeword || !hasSelection || hasTransmitted;

  // Clear remains available after transmission.
  clearBitSelectionBtn.disabled = !currentCodeword;

  // Receiver can check the codeword only once per experiment.
  sendCorruptBtn.disabled = !currentCodeword || hasTransmitted;
}

// Burst length = last corrupted position - first corrupted position + 1.
function getBurstLength() {
  if (errorPositions.size === 0) return 0;

  const positions = [...errorPositions].sort((a, b) => a - b);

  return positions[positions.length - 1] - positions[0] + 1;
}

function updateBurstInfo() {
  const positions = [...errorPositions].sort((a, b) => a - b);

  if (positions.length === 0) {
    burstInfo.textContent =
      'No error bits currently differ from the original codeword. Burst length: 0.';
    return;
  }

  const first = positions[0];
  const last = positions[positions.length - 1];
  const burstLength = getBurstLength();

  burstInfo.textContent =
    `Corrupted positions: ${positions.join(', ')}. ` +
    `${positions.length} bit(s) currently corrupted. ` +
    `Burst length (first to last corrupted bit): ${burstLength} bit(s) — ` +
    `positions ${first} to ${last}.`;
}

function renderBitCheckboxes() {
  bitCheckboxes.replaceChildren();

  for (let i = 0; i < currentCodeword.length; i++) {
    const position = i + 1;

    const label = document.createElement('label');
    label.className = 'bit-checkbox';

    if (errorPositions.has(position)) {
      label.classList.add('is-corrupted');
    }

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.value = String(position);
    checkbox.disabled = hasTransmitted;
    checkbox.setAttribute(
      'aria-label',
      `Select bit ${position}, current value ${receivedBits[i]}`
    );

    const text = document.createElement('span');
    text.textContent =
      `Bit ${position}: ${receivedBits[i]}` +
      (errorPositions.has(position) ? ' (corrupted)' : '');

    label.append(checkbox, text);
    bitCheckboxes.append(label);

    checkbox.addEventListener('change', updateActionButtons);
  }

  updateActionButtons();
}

// Flip all currently selected bits.
function flipSelectedBits() {
  if (!currentCodeword) return;

  const selected = getSelectedPositions();
  if (selected.length === 0) return;

  const bits = receivedBits.split('');

  selected.forEach(position => {
    const index = position - 1;

    bits[index] = bits[index] === '0' ? '1' : '0';

    // If the bit matches the original again, it is no longer corrupted.
    if (bits[index] === currentCodeword[index]) {
      errorPositions.delete(position);
    } else {
      errorPositions.add(position);
    }
  });

  receivedBits = bits.join('');

  // Rebuild checkboxes so the user can choose another combination.
  renderBitCheckboxes();

  const positionText = selected.map(position => `Bit ${position}`).join(', ');

  flipFeedback.textContent =
    `✓ Flipped ${selected.length} bit(s): ${positionText}. ` +
    'Select another combination or clear the experiment to start fresh.';

  updateBurstInfo();

  channelOutput.className = 'empty-state';
  channelOutput.textContent =
    `Current received bits: ${receivedBits}. ` +
    'Transmit to Receiver when you are ready.';

  // A new flip makes the previous receiver result outdated.
  receiverStatus.hidden = true;
}

// Clear selection AND restore the original codeword.
// This does not reset the CRC calculation or input values.
function clearBitSelection() {
  hasTransmitted = false;
  if (!currentCodeword) return;

  // Restore the original codeword in the simulated channel.
  receivedBits = currentCodeword;

  // Remove all previously introduced errors.
  errorPositions.clear();

  // Rebuild all checkboxes as unchecked.
  renderBitCheckboxes();

  // Clear previous feedback and burst calculation.
  flipFeedback.textContent =
    'Selection and previous bit flips cleared. You can now choose a new combination.';

  updateBurstInfo();

  // Clear the previous receiver result.
  receiverStatus.hidden = true;
  receiverTitle.textContent = '';
  receiverMessage.textContent = '';

  // Reset the channel to the original codeword.
  channelOutput.className = 'empty-state';
  channelOutput.textContent =
    `Original codeword restored: ${currentCodeword}. ` +
    'Choose a new combination of bits to begin another experiment.';

  updateActionButtons();
}

function calculateCRC() {
  const data = dataInput.value.trim();
  const generator = generatorInput.value.trim();

  const validationMessage = validateInputs(data, generator);
  setError(validationMessage);

  if (validationMessage) return;

  currentData = data;
  currentGenerator = generator;

  const appendedData = data + '0'.repeat(generator.length - 1);
  const division = divideModulo2(appendedData, generator);

  currentRemainder = division.remainder;
  currentCodeword = data + currentRemainder;
  receivedBits = currentCodeword;
  divisionTrace = division.trace;
  errorPositions = new Set();
  hasTransmitted = false;

  senderOutput.hidden = false;
  remainderOutput.textContent = currentRemainder;

  codewordOutput.replaceChildren();
  codewordOutput.append(document.createTextNode(currentData));

  const crcPart = document.createElement('span');
  crcPart.className = 'crc-bits';
  crcPart.textContent = currentRemainder;
  codewordOutput.append(crcPart);

  dataLength.textContent = `${currentData.length} bits`;
  crcLength.textContent = `${currentRemainder.length} bits`;

  renderDivision(divisionTrace, currentRemainder);
  renderBitCheckboxes();

  flipFeedback.textContent =
    'No bits have been flipped yet. Select any bit positions, then choose Flip selected bits.';

  updateBurstInfo();

  channelOutput.className = 'empty-state';
  channelOutput.textContent =
    `Codeword ready: ${currentCodeword}. You can transmit it unchanged or flip bits first.`;

  receiverStatus.hidden = true;
}

function showReceiverResult() {
  if (!currentCodeword || hasTransmitted) return;

  hasTransmitted = true;

  // Lock bit selection after transmission.
  renderBitCheckboxes();

  const check = divideModulo2(receivedBits, currentGenerator);

  channelOutput.className = '';
  channelOutput.replaceChildren();

  const label = document.createElement('div');
  label.className = 'output-label';
  label.textContent = 'RECEIVED CODEWORD';

  const code = document.createElement('div');
  code.className = 'code-output';
  code.textContent = receivedBits;

  channelOutput.append(label, code);

  const remainderLabel = document.createElement('div');
  remainderLabel.className = 'output-label';
  remainderLabel.style.marginTop = '12px';
  remainderLabel.textContent = 'RECEIVER CHECK REMAINDER';

  const remainder = document.createElement('div');
  remainder.className = 'code-output';
  remainder.textContent = check.remainder;

  channelOutput.append(remainderLabel, remainder);

  receiverStatus.hidden = false;
  receiverStatus.className =
    `status-box ${check.remainder.includes('1') ? 'warning' : 'success'}`;

  if (check.remainder.includes('1')) {
    receiverTitle.textContent = 'Error detected';
    receiverMessage.textContent =
      'The received codeword has a nonzero remainder. The receiver detects an error.';
  } else if (errorPositions.size > 0) {
    receiverTitle.textContent = 'Zero remainder — error not detected';
    receiverMessage.textContent =
      'The received bits differ from the original codeword, but this error pattern ' +
      'produced a zero remainder. Some error patterns can go undetected by CRC.';
  } else {
    receiverTitle.textContent = 'No error detected';
    receiverMessage.textContent =
      'The original codeword was checked and produced a zero remainder.';
  }

  updateActionButtons();
}

  

function resetLab() {
  dataInput.value = '1101';
  generatorInput.value = '1011';

  currentData = '';
  currentGenerator = '';
  currentRemainder = '';
  currentCodeword = '';
  receivedBits = '';
  divisionTrace = [];
  errorPositions = new Set();
  hasTransmitted = false;

  senderOutput.hidden = true;
  setError('');

  divisionOutput.className = 'empty-state';
  divisionOutput.textContent =
    'Enter valid data and a generator, then select Calculate CRC to see the division steps here.';

  bitCheckboxes.replaceChildren();

  const help = document.createElement('span');
  help.className = 'field-help';
  help.textContent = 'Calculate CRC to generate the bit choices.';
  bitCheckboxes.append(help);

  flipSelectedBitsBtn.disabled = true;
  clearBitSelectionBtn.disabled = true;
  sendCorruptBtn.disabled = true;

  flipFeedback.textContent = 'No bits have been flipped yet.';
  burstInfo.textContent = 'Burst length will appear after you flip bits.';

  channelOutput.className = 'empty-state';
  channelOutput.textContent = 'The channel is waiting for a codeword.';

  receiverStatus.hidden = true;
}

calculateBtn.addEventListener('click', calculateCRC);

exampleBtn.addEventListener('click', () => {
  dataInput.value = '1101';
  generatorInput.value = '1011';
  calculateCRC();
});

flipSelectedBitsBtn.addEventListener('click', flipSelectedBits);
clearBitSelectionBtn.addEventListener('click', clearBitSelection);
sendCorruptBtn.addEventListener('click', showReceiverResult);
resetBtn.addEventListener('click', resetLab);

[dataInput, generatorInput].forEach(input => {
  input.addEventListener('keydown', event => {
    if (event.key === 'Enter') calculateCRC();
  });
});


const statusTransitions = {
  new: ["contacted"],
  contacted: ["qualified", "closed_lost"],
  qualified: ["closed_won", "closed_lost"],
  closed_won: [],
  closed_lost: [],
};

function isValidStatusTransition(currentStatus, newStatus) {
  return statusTransitions[currentStatus]?.includes(newStatus) || false;
}

module.exports = { isValidStatusTransition };
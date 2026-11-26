'use strict';

const crypto = require('crypto');

// In-memory issue store, keyed by project name.
// This boilerplate has no database; issues live for the life of the server process.
const issues = {};

function newId() {
  // 24-character hex string, same shape as a MongoDB ObjectId.
  return crypto.randomBytes(12).toString('hex');
}

function toBoolean(value) {
  if (value === 'true') return true;
  if (value === 'false') return false;
  return value;
}

module.exports = function (app) {

  app.route('/api/issues/:project')

    .get(function (req, res){
      let project = req.params.project;
      let result = issues[project] || [];
      const query = req.query;
      const keys = Object.keys(query);
      if (keys.length) {
        result = result.filter(function (issue) {
          return keys.every(function (key) {
            return String(issue[key]) === String(query[key]);
          });
        });
      }
      res.json(result);
    })

    .post(function (req, res){
      let project = req.params.project;
      const issue_title = req.body.issue_title;
      const issue_text = req.body.issue_text;
      const created_by = req.body.created_by;
      const assigned_to = req.body.assigned_to;
      const status_text = req.body.status_text;
      if (!issue_title || !issue_text || !created_by) {
        return res.json({ error: 'required field(s) missing' });
      }
      const now = new Date().toISOString();
      const issue = {
        _id: newId(),
        issue_title: issue_title,
        issue_text: issue_text,
        created_by: created_by,
        assigned_to: assigned_to || '',
        status_text: status_text || '',
        created_on: now,
        updated_on: now,
        open: true
      };
      if (!issues[project]) {
        issues[project] = [];
      }
      issues[project].push(issue);
      res.json(issue);
    })

    .put(function (req, res){
      let project = req.params.project;
      const _id = req.body._id;
      if (!_id) {
        return res.json({ error: 'missing _id' });
      }
      const updates = {};
      if (req.body.issue_title !== undefined) updates.issue_title = req.body.issue_title;
      if (req.body.issue_text !== undefined) updates.issue_text = req.body.issue_text;
      if (req.body.created_by !== undefined) updates.created_by = req.body.created_by;
      if (req.body.assigned_to !== undefined) updates.assigned_to = req.body.assigned_to;
      if (req.body.status_text !== undefined) updates.status_text = req.body.status_text;
      if (req.body.open !== undefined) updates.open = toBoolean(req.body.open);
      if (Object.keys(updates).length === 0) {
        return res.json({ error: 'no update field(s) sent', '_id': _id });
      }
      const list = issues[project] || [];
      const issue = list.find(function (item) { return item._id === _id; });
      if (!issue) {
        return res.json({ error: 'could not update', '_id': _id });
      }
      Object.assign(issue, updates);
      issue.updated_on = new Date().toISOString();
      res.json({ result: 'successfully updated', '_id': _id });
    })

    .delete(function (req, res){
      let project = req.params.project;
      const _id = req.body._id;
      if (!_id) {
        return res.json({ error: 'missing _id' });
      }
      const list = issues[project] || [];
      const index = list.findIndex(function (item) { return item._id === _id; });
      if (index === -1) {
        return res.json({ error: 'could not delete', '_id': _id });
      }
      list.splice(index, 1);
      res.json({ result: 'successfully deleted', '_id': _id });
    });

};

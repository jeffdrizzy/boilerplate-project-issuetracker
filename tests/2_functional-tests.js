const chaiHttp = require('chai-http');
const chai = require('chai');
const assert = chai.assert;
const server = require('../server');

chai.use(chaiHttp);

suite('Functional Tests', function() {

  let testId;

  test('Create an issue with every field: POST /api/issues/{project} => object with issue data', function(done) {
    chai.request(server)
      .post('/api/issues/apitest')
      .send({
        issue_title: 'Test Title',
        issue_text: 'Test Text',
        created_by: 'Test Creator',
        assigned_to: 'Test Assignee',
        status_text: 'Test Status'
      })
      .end(function(err, res) {
        assert.equal(res.status, 200);
        assert.equal(res.body.issue_title, 'Test Title');
        assert.equal(res.body.issue_text, 'Test Text');
        assert.equal(res.body.created_by, 'Test Creator');
        assert.equal(res.body.assigned_to, 'Test Assignee');
        assert.equal(res.body.status_text, 'Test Status');
        assert.equal(res.body.open, true);
        assert.isDefined(res.body._id);
        assert.isDefined(res.body.created_on);
        assert.isDefined(res.body.updated_on);
        testId = res.body._id;
        done();
      });
  });

  test('Create an issue with only required fields: POST /api/issues/{project} => object with issue data', function(done) {
    chai.request(server)
      .post('/api/issues/apitest')
      .send({
        issue_title: 'Required Only Title',
        issue_text: 'Required Only Text',
        created_by: 'Required Only Creator'
      })
      .end(function(err, res) {
        assert.equal(res.status, 200);
        assert.equal(res.body.issue_title, 'Required Only Title');
        assert.equal(res.body.issue_text, 'Required Only Text');
        assert.equal(res.body.created_by, 'Required Only Creator');
        assert.equal(res.body.assigned_to, '');
        assert.equal(res.body.status_text, '');
        assert.equal(res.body.open, true);
        assert.isDefined(res.body._id);
        assert.isDefined(res.body.created_on);
        assert.isDefined(res.body.updated_on);
        done();
      });
  });

  test('Create an issue with missing required fields: POST /api/issues/{project} => {error: "required field(s) missing"}', function(done) {
    chai.request(server)
      .post('/api/issues/apitest')
      .send({
        issue_title: 'Missing Fields Title'
      })
      .end(function(err, res) {
        assert.equal(res.status, 200);
        assert.equal(res.body.error, 'required field(s) missing');
        done();
      });
  });

  test('View issues on a project: GET /api/issues/{project} => Array of objects with issue data', function(done) {
    chai.request(server)
      .get('/api/issues/apitest')
      .end(function(err, res) {
        assert.equal(res.status, 200);
        assert.isArray(res.body);
        assert.isAtLeast(res.body.length, 1);
        res.body.forEach(function(issue) {
          assert.isDefined(issue._id);
          assert.isDefined(issue.issue_title);
          assert.isDefined(issue.issue_text);
          assert.isDefined(issue.created_by);
          assert.isDefined(issue.assigned_to);
          assert.isDefined(issue.status_text);
          assert.isDefined(issue.created_on);
          assert.isDefined(issue.updated_on);
          assert.isDefined(issue.open);
        });
        done();
      });
  });

  test('View issues on a project with one filter: GET /api/issues/{project}?open=true => Array of objects with issue data', function(done) {
    chai.request(server)
      .get('/api/issues/apitest?open=true')
      .end(function(err, res) {
        assert.equal(res.status, 200);
        assert.isArray(res.body);
        assert.isAtLeast(res.body.length, 1);
        res.body.forEach(function(issue) {
          assert.equal(issue.open, true);
        });
        done();
      });
  });

  test('View issues on a project with multiple filters: GET /api/issues/{project}?open=true&assigned_to=Test Assignee => Array of objects with issue data', function(done) {
    chai.request(server)
      .get('/api/issues/apitest?open=true&assigned_to=Test Assignee')
      .end(function(err, res) {
        assert.equal(res.status, 200);
        assert.isArray(res.body);
        assert.isAtLeast(res.body.length, 1);
        res.body.forEach(function(issue) {
          assert.equal(issue.open, true);
          assert.equal(issue.assigned_to, 'Test Assignee');
        });
        done();
      });
  });

  test('Update one field on an issue: PUT /api/issues/{project} => {result: "successfully updated", "_id": _id}', function(done) {
    chai.request(server)
      .put('/api/issues/apitest')
      .send({
        _id: testId,
        status_text: 'Updated Status'
      })
      .end(function(err, res) {
        assert.equal(res.status, 200);
        assert.equal(res.body.result, 'successfully updated');
        assert.equal(res.body._id, testId);
        done();
      });
  });

  test('Update multiple fields on an issue: PUT /api/issues/{project} => {result: "successfully updated", "_id": _id}', function(done) {
    chai.request(server)
      .put('/api/issues/apitest')
      .send({
        _id: testId,
        issue_title: 'Updated Title',
        issue_text: 'Updated Text'
      })
      .end(function(err, res) {
        assert.equal(res.status, 200);
        assert.equal(res.body.result, 'successfully updated');
        assert.equal(res.body._id, testId);
        done();
      });
  });

  test('Update an issue with missing _id: PUT /api/issues/{project} => {error: "missing _id"}', function(done) {
    chai.request(server)
      .put('/api/issues/apitest')
      .send({
        status_text: 'No Id Status'
      })
      .end(function(err, res) {
        assert.equal(res.status, 200);
        assert.equal(res.body.error, 'missing _id');
        done();
      });
  });

  test('Update an issue with no fields to update: PUT /api/issues/{project} => {error: "no update field(s) sent", "_id": _id}', function(done) {
    chai.request(server)
      .put('/api/issues/apitest')
      .send({
        _id: testId
      })
      .end(function(err, res) {
        assert.equal(res.status, 200);
        assert.equal(res.body.error, 'no update field(s) sent');
        assert.equal(res.body._id, testId);
        done();
      });
  });

  test('Update an issue with an invalid _id: PUT /api/issues/{project} => {error: "could not update", "_id": _id}', function(done) {
    chai.request(server)
      .put('/api/issues/apitest')
      .send({
        _id: 'not-a-real-id',
        status_text: 'Invalid Id Status'
      })
      .end(function(err, res) {
        assert.equal(res.status, 200);
        assert.equal(res.body.error, 'could not update');
        assert.equal(res.body._id, 'not-a-real-id');
        done();
      });
  });

  test('Delete an issue: DELETE /api/issues/{project} => {result: "successfully deleted", "_id": _id}', function(done) {
    chai.request(server)
      .delete('/api/issues/apitest')
      .send({
        _id: testId
      })
      .end(function(err, res) {
        assert.equal(res.status, 200);
        assert.equal(res.body.result, 'successfully deleted');
        assert.equal(res.body._id, testId);
        done();
      });
  });

  test('Delete an issue with an invalid _id: DELETE /api/issues/{project} => {error: "could not delete", "_id": _id}', function(done) {
    chai.request(server)
      .delete('/api/issues/apitest')
      .send({
        _id: 'not-a-real-id'
      })
      .end(function(err, res) {
        assert.equal(res.status, 200);
        assert.equal(res.body.error, 'could not delete');
        assert.equal(res.body._id, 'not-a-real-id');
        done();
      });
  });

  test('Delete an issue with missing _id: DELETE /api/issues/{project} => {error: "missing _id"}', function(done) {
    chai.request(server)
      .delete('/api/issues/apitest')
      .send({})
      .end(function(err, res) {
        assert.equal(res.status, 200);
        assert.equal(res.body.error, 'missing _id');
        done();
      });
  });

});

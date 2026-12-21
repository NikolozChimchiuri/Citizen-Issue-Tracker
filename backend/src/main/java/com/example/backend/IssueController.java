package com.example.backend;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/issues")
@CrossOrigin(origins = "*")
public class IssueController {

    private final IssueRepository issueRepository;
    private final CommentRepository commentRepository;

    public IssueController(IssueRepository issueRepository, CommentRepository commentRepository) {
        this.issueRepository = issueRepository;
        this.commentRepository = commentRepository;
    }

    @GetMapping
    public List<Issue> getAllIssues(@RequestParam(required = false) String district) {
        if (district != null && !district.trim().isEmpty()) {
            return issueRepository.findByDistrict(district);
        }
        return issueRepository.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Issue> getIssueById(@PathVariable Long id) {
        return issueRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public Issue createIssue(@RequestBody Issue issue) {
        if (issue.getStatus() == null || issue.getStatus().isEmpty()) {
            issue.setStatus("OPEN");
        }
        if (issue.getUpvotes() == 0) {
            issue.setUpvotes(1);
        }
        return issueRepository.save(issue);
    }

    @PostMapping("/{id}/upvote")
    public ResponseEntity<Issue> upvoteIssue(@PathVariable Long id) {
        return issueRepository.findById(id).map(issue -> {
            issue.setUpvotes(issue.getUpvotes() + 1);
            return ResponseEntity.ok(issueRepository.save(issue));
        }).orElse(ResponseEntity.notFound().build());
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<Issue> updateStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        String newStatus = body.get("status");
        if (newStatus == null || newStatus.isEmpty()) {
            return ResponseEntity.badRequest().build();
        }
        return issueRepository.findById(id).map(issue -> {
            issue.setStatus(newStatus);
            return ResponseEntity.ok(issueRepository.save(issue));
        }).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/{id}/comments")
    public ResponseEntity<Issue> addComment(@PathVariable Long id, @RequestBody Comment comment) {
        return issueRepository.findById(id).map(issue -> {
            comment.setIssue(issue);
            commentRepository.save(comment);
            return ResponseEntity.ok(issue);
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteIssue(@PathVariable Long id) {
        if (!issueRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        issueRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
package com.example.backend;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/issues")
@CrossOrigin(origins = "*")
public class IssueController {

    private final IssueService issueService;

    public IssueController(IssueService issueService) {
        this.issueService = issueService;
    }

    @GetMapping
    public List<Issue> getAllIssues() {
        return issueService.getAllIssues();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Issue> getIssueById(@PathVariable Long id) {
        return issueService.getIssueById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/p/{publicId}")
    public ResponseEntity<Issue> getIssueByPublicId(@PathVariable String publicId) {
        return issueService.getIssueByPublicId(publicId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public Issue createIssue(@RequestBody Issue issue) {
        return issueService.saveIssue(issue);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Issue> updateIssue(@PathVariable Long id, @RequestBody Issue updatedIssue) {
        return issueService.getIssueById(id).map(existing -> {
            existing.setTitle(updatedIssue.getTitle());
            existing.setDescription(updatedIssue.getDescription());
            existing.setDistrict(updatedIssue.getDistrict());
            existing.setCategory(updatedIssue.getCategory());
            existing.setPriority(updatedIssue.getPriority());
            existing.setStatus(updatedIssue.getStatus());
            if (updatedIssue.getUpvotes() != null) {
                existing.setUpvotes(updatedIssue.getUpvotes());
            }
            return ResponseEntity.ok(issueService.saveIssue(existing));
        }).orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/p/{publicId}")
    public ResponseEntity<Issue> updateIssueByPublicId(@PathVariable String publicId, @RequestBody Issue updatedIssue) {
        return issueService.getIssueByPublicId(publicId).map(existing -> {
            existing.setTitle(updatedIssue.getTitle());
            existing.setDescription(updatedIssue.getDescription());
            existing.setDistrict(updatedIssue.getDistrict());
            existing.setCategory(updatedIssue.getCategory());
            existing.setPriority(updatedIssue.getPriority());
            existing.setStatus(updatedIssue.getStatus());
            if (updatedIssue.getUpvotes() != null) {
                existing.setUpvotes(updatedIssue.getUpvotes());
            }
            return ResponseEntity.ok(issueService.saveIssue(existing));
        }).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/{id}/upvote")
    public ResponseEntity<Issue> upvoteIssue(@PathVariable Long id) {
        return issueService.getIssueById(id).map(issue -> {
            int current = issue.getUpvotes() == null ? 0 : issue.getUpvotes();
            issue.setUpvotes(current + 1);
            return ResponseEntity.ok(issueService.saveIssue(issue));
        }).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/p/{publicId}/upvote")
    public ResponseEntity<Issue> upvoteIssueByPublicId(@PathVariable String publicId) {
        return issueService.getIssueByPublicId(publicId).map(issue -> {
            int current = issue.getUpvotes() == null ? 0 : issue.getUpvotes();
            issue.setUpvotes(current + 1);
            return ResponseEntity.ok(issueService.saveIssue(issue));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteIssue(@PathVariable Long id) {
        issueService.deleteIssue(id);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/p/{publicId}")
    public ResponseEntity<Void> deleteIssueByPublicId(@PathVariable String publicId) {
        issueService.deleteByPublicId(publicId);
        return ResponseEntity.noContent().build();
    }
}
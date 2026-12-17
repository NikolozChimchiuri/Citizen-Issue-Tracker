package com.example.backend;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface IssueRepository extends JpaRepository<Issue, Long> {
    Optional<Issue> findByPublicId(String publicId);
    void deleteByPublicId(String publicId);
}
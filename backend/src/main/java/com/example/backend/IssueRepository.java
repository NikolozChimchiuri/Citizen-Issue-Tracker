package com.example.backend;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface IssueRepository extends JpaRepository<Issue, Long> {
    List<Issue> findByDistrict(String district);
    Optional<Issue> findByPublicId(String publicId);
    void deleteByPublicId(String publicId);
}
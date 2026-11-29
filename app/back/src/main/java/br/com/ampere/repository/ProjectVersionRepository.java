package br.com.ampere.repository;

import br.com.ampere.domain.FixedStandards;
import br.com.ampere.domain.ProjectStatus;
import br.com.ampere.domain.ProjectVersion;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ProjectVersionRepository extends JpaRepository<ProjectVersion, Long> {

  void deleteAllByProjectId(Long projectId);

  /** Lifts ProjectVersionGuard for the rest of the transaction: the demo reset and draft delete. */
  @Query(value = "SELECT set_config('ampere.version_cleanup', 'on', true)", nativeQuery = true)
  String allowCleanup();

  @Query(
      """
      SELECT project.id FROM Project project
      WHERE project.status IN :statuses AND project.submittedAt IS NOT NULL
        AND NOT EXISTS (SELECT 1 FROM ProjectVersion version WHERE version.project = project)
      ORDER BY project.id
      """)
  List<Long> findProjectIdsWithoutVersion(@Param("statuses") Collection<ProjectStatus> statuses);

  @Query(
      """
      SELECT version FROM ProjectVersion version
      LEFT JOIN FETCH version.author
      JOIN FETCH version.calculation
      JOIN FETCH version.project
      WHERE version.project.id = :projectId
      ORDER BY version.number
      """)
  List<ProjectVersion> findAllByProjectId(@Param("projectId") Long projectId);

  @Query(
      """
      SELECT version FROM ProjectVersion version
      LEFT JOIN FETCH version.author
      JOIN FETCH version.calculation
      JOIN FETCH version.project
      WHERE version.project.id = :projectId AND version.number = :number
      """)
  Optional<ProjectVersion> findByProjectIdAndNumber(
      @Param("projectId") Long projectId, @Param("number") int number);

  /** Reads only the date and the standard pairs, without loading the calculation. */
  @Query(
      """
      SELECT new br.com.ampere.domain.FixedStandards(
        version.submittedAt,
        calculation.mainStandard, calculation.mainStandardRevision,
        calculation.secondaryStandard, calculation.secondaryStandardRevision)
      FROM ProjectVersion version
      JOIN version.calculation calculation
      WHERE version.project.id = :projectId AND version.number = :number
      """)
  Optional<FixedStandards> findStandardsByProjectIdAndNumber(
      @Param("projectId") Long projectId, @Param("number") int number);

  @Query(
      """
      SELECT version FROM ProjectVersion version
      JOIN FETCH version.project
      WHERE version.project.id = :projectId
      ORDER BY version.number DESC
      LIMIT 1
      """)
  Optional<ProjectVersion> findLatestByProjectId(@Param("projectId") Long projectId);

  @Query(
      """
      SELECT version FROM ProjectVersion version
      JOIN FETCH version.project
      WHERE version.verificationCode = :code
      """)
  Optional<ProjectVersion> findByVerificationCode(@Param("code") String code);

  @Query(
      """
      SELECT version FROM ProjectVersion version
      JOIN FETCH version.project
      WHERE version.memorialSha256 = :sha256
      """)
  Optional<ProjectVersion> findByMemorialSha256(@Param("sha256") String sha256);

  /**
   * Pre-validation warnings of each submitted version's calculation; versions without one omitted.
   */
  @Query(
      """
      SELECT version.project.id AS projectId, version.number AS number, COUNT(item) AS warnings
      FROM ProjectVersion version
      JOIN version.calculation calculation
      JOIN calculation.checks item
      WHERE version.project.id IN :projectIds
        AND item.status = br.com.ampere.domain.CheckStatus.WARNING
      GROUP BY version.project.id, version.number
      """)
  List<VersionWarnings> countWarnings(@Param("projectIds") Collection<Long> projectIds);

  interface VersionWarnings {

    Long getProjectId();

    int getNumber();

    long getWarnings();
  }
}

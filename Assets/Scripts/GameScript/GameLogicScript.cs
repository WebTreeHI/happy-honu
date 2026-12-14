using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.UI; //to refer to score Text variable
using UnityEngine.SceneManagement; //to refer to the restart button

public class GameLogicScript : MonoBehaviour
{
  public int playerScore;
  public GameObject ScoreText;
  public GameObject GameOverState;
  public AudioSource happyBellSFX;

  [SerializeField] private GameObject swimPrompt;
  [SerializeField] private ObstacleSpawnerScript obstacleSpawner;

  public bool HasStarted { get; private set; }
  private bool runEnded;

  public void StartRun()
  {
    HasStarted = true;
    swimPrompt.SetActive(false);
    obstacleSpawner.enabled = true;
  }

  [ContextMenu("Increase Score")]
  public void addScore(int scoreToAdd)
  {
    if (!HasStarted || runEnded)
      return;

    playerScore = playerScore + scoreToAdd;
    ScoreText.GetComponent<TMPro.TextMeshProUGUI>().text = playerScore.ToString();
    happyBellSFX.Play();
  }

  public void restartGame()
  {
    SceneManager.LoadScene(SceneManager.GetActiveScene().name);
  }

  public void gameOver()
  {
    if (runEnded)
      return;

    runEnded = true;
    obstacleSpawner.enabled = false;

    GameOverState.SetActive(true);
  }

}
